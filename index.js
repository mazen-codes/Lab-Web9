const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DATABASE_NAME = 'Lab9_Web';
const COLLECTION_NAME = 'Users_data';

const app = express();
app.use(express.json());

const client = new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
let posts;


function toPostResponse(post) {
    return {
        id: post._id.toHexString(),
        title: post.title,
        content: post.content,
        comments: (post.comments || []).map((comment) => ({
            id: comment._id.toHexString(),
            author: comment.author,
            text: comment.text,
        })),
    };
}

function parsePostId(id) {
    if (ObjectId.isValid(id)) {
        return new ObjectId(id);
    }
    return null;
}


app.post('/posts', async (req, res) => {
    const post = {
        title: req.body.title,
        content: req.body.content,
        comments: [],
    };

    const result = await posts.insertOne(post);

    res.status(201).json(toPostResponse({ ...post, _id: result.insertedId }));
});

app.get('/posts', async (req, res) => {
    const results = await posts.find().toArray();

    res.json(results.map(toPostResponse));
});

app.get('/posts/:id', async (req, res) => {
    const postId = parsePostId(req.params.id);

    let post = null;
    if (postId) {
        post = await posts.findOne({ _id: postId });
    }

    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }

    res.json(toPostResponse(post));
});

app.put('/posts/:id', async (req, res) => {
    const postId = parsePostId(req.params.id);

    if (!postId) {
        return res.status(404).json({ error: 'Post not found' });
    }

    const updates = {};

    if (req.body.title !== undefined) {
        updates.title = req.body.title;
    }

    if (req.body.content !== undefined) {
        updates.content = req.body.content;
    }

    const result = await posts.updateOne({ _id: postId }, { $set: updates });

    if (!result.matchedCount) {
        return res.status(404).json({ error: 'Post not found' });
    }

    const updatedPost = await posts.findOne({ _id: postId });

    res.json(toPostResponse(updatedPost));
});

app.delete('/posts/:id', async (req, res) => {
    const postId = parsePostId(req.params.id);

    let post = null;
    if (postId) {
        post = await posts.findOneAndDelete({ _id: postId });
    }

    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ message: 'Post deleted', post: toPostResponse(post) });
});


app.post('/posts/:id/comments', async (req, res) => {
    const postId = parsePostId(req.params.id);

    if (!postId) {
        return res.status(404).json({ error: 'Post not found' });
    }

    const comment = {
        _id: new ObjectId(),
        author: req.body.author || 'Anonymous',
        text: req.body.text ?? req.body.content,
    };

    const result = await posts.updateOne(
        { _id: postId },
        { $push: { comments: comment } }
    );

    if (!result.matchedCount) {
        return res.status(404).json({ error: 'Post not found' });
    }

    res.status(201).json({
        id: comment._id.toHexString(),
        author: comment.author,
        text: comment.text,
    });
});

app.get('/posts/:id/comments', async (req, res) => {
    const postId = parsePostId(req.params.id);

    let post = null;
    if (postId) {
        post = await posts.findOne({ _id: postId });
    }

    if (!post) {
        return res.status(404).json({ error: 'Post not found' });
    }

    res.json(toPostResponse(post).comments);
});


async function startServer() {
    try {
        await client.connect();
        posts = client.db(DATABASE_NAME).collection(COLLECTION_NAME);

        const port = process.env.PORT || 3000;

        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
            console.log(`Connected to MongoDB database "${DATABASE_NAME}"`);
        });
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error);
        await client.close();
        process.exitCode = 1;
    }
}

startServer();
