# Lab 8 Posts API

A small REST API for creating and managing posts and their comments. It is built with Express and stores its data in MongoDB.

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Community Server (Compass alone is only a database client)

## Run the project

Make sure your local MongoDB server is running, then from the project directory install the dependencies and start the API:

```powershell
npm install
node index.js
```

By default, the API connects to `mongodb://127.0.0.1:27017` and stores posts in the `Lab9_Web` database's `Users_data` collection. It listens at `http://localhost:3000`; stop it with `Ctrl+C`.

Open MongoDB Compass and connect to `mongodb://127.0.0.1:27017` to view the `Lab9_Web` database and its `Users_data` collection. If your MongoDB server uses different settings, set `MONGODB_URI`, `MONGODB_DB`, and/or `MONGODB_COLLECTION` before starting the API:

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017"
$env:MONGODB_DB = "Lab9_Web"
$env:MONGODB_COLLECTION = "Users_data"
node index.js
```

This project will write post documents to `Users_data`. If that collection is already being used for user records, set `MONGODB_COLLECTION` to `posts` instead so the two document types stay separate.

## API

All request and response bodies use JSON. Post and comment IDs are assigned by the server.

| Method | Endpoint | Purpose | Success | Not found |
| --- | --- | --- | --- | --- |
| `POST` | `/posts` | Create a post | `201 Created` | — |
| `GET` | `/posts` | List all posts | `200 OK` | — |
| `GET` | `/posts/:id` | Get a post | `200 OK` | `404 Not Found` |
| `PUT` | `/posts/:id` | Update a post | `200 OK` | `404 Not Found` |
| `DELETE` | `/posts/:id` | Delete a post | `200 OK` | `404 Not Found` |
| `POST` | `/posts/:id/comments` | Add a comment | `201 Created` | `404 Not Found` |
| `GET` | `/posts/:id/comments` | List a post's comments | `200 OK` | `404 Not Found` |

### Posts

Create a post with `title` and `content`:

```json
{
  "title": "A Small Reminder to Take a Break",
  "content": "A short walk and a glass of water can help me refocus."
}
```

A post response includes its MongoDB ObjectId as a string and a comments array:

```json
{
  "id": "665f1a2b3c4d5e6f708192a3",
  "title": "A Small Reminder to Take a Break",
  "content": "A short walk and a glass of water can help me refocus.",
  "comments": []
}
```

`PUT /posts/:id` accepts either or both of `title` and `content`; fields not included in the request stay unchanged.

### Comments

Add a comment using `author` and `text`:

```json
{
  "author": "Seif Emad",
  "text": "Taking a short break helps me return with a clearer mind."
}
```

The comment response contains `id`, `author`, and `text`. If `author` is omitted, it defaults to `"Anonymous"`. The comment text can be sent as `text` or, for compatibility, as `content`.

### Errors

Requests for a post that does not exist return `404 Not Found`:

```json
{
  "error": "Post not found"
}
```

## Try it with PowerShell

These examples use `curl.exe` and PowerShell's `--%` stop-parsing token so JSON quotes reach curl correctly. Start with the create request, then replace the sample ID in the remaining commands with the returned post ID.

```powershell
curl.exe --% -i -X POST http://localhost:3000/posts -H "Content-Type: application/json" -d "{""title"":""A Small Reminder to Take a Break"",""content"":""A short walk and a glass of water can help me refocus.""}"
curl.exe -i http://localhost:3000/posts
curl.exe -i http://localhost:3000/posts/665f1a2b3c4d5e6f708192a3
curl.exe --% -i -X PUT http://localhost:3000/posts/665f1a2b3c4d5e6f708192a3 -H "Content-Type: application/json" -d "{""title"":""A Quick Reset for a Better Day""}"
curl.exe --% -i -X POST http://localhost:3000/posts/665f1a2b3c4d5e6f708192a3/comments -H "Content-Type: application/json" -d "{""author"":""Seif Emad"",""text"":""Taking a short break helps me return with a clearer mind.""}"
curl.exe -i http://localhost:3000/posts/665f1a2b3c4d5e6f708192a3/comments
curl.exe -i -X DELETE http://localhost:3000/posts/665f1a2b3c4d5e6f708192a3
```
