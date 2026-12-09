# After School Classes – Back End (M01038332)

This is the back end I built for my CST3144 After School Classes coursework. It is a REST API made with Express.js, and I used MongoDB Atlas with the native MongoDB driver.

## Links

| What | Link |
|---|---|
| Front end – GitHub repository | https://github.com/Rayaan-office/CST3144CW1-M01038332 |
| Front end – GitHub Pages | https://rayaan-office.github.io/CST3144CW1-M01038332/ |
| Back end – GitHub repository | https://github.com/Rayaan-office/CST3144CW1-Backend-M01038332 |
| Back end – Render (all lessons) | https://cst3144cw1-backend-m01038332.onrender.com/lessons |

## Database

I store everything in a MongoDB Atlas database called `after_school_classes`, which has three collections:

| Collection | Fields |
|---|---|
| `lesson` | `id`, `topic`, `description`, `location`, `price`, `space`, `image`, `rating` |
| `order` | `name`, `phone`, `lessonIDs` (I save one ID for each space booked), `space` |
| `teacher` | `id`, `firstName`, `lastName`, `lessonIDs` (the lessons each teacher teaches) |

## Routes

These are the routes I made:

Each group of routes is in its own file in the `routes/` folder (using `express.Router()`), and `server.js` connects them.

| Method | Route | What it does |
|---|---|---|
| GET | `/lessons` | Returns all lessons |
| POST | `/orders` | Saves a new order |
| PUT | `/lessons/:id` | Updates any field of a lesson, e.g. `{ "space": 4 }` |
| GET | `/search?q=text` | Searches lessons by topic, location, price or space |
| GET | `/enrolment/:lessonid` | Returns how many spaces have been bought for a lesson |
| GET | `/teachers` | Returns all teachers |
| GET | `/teachers/:id/lessons` | Returns the lessons taught by one teacher |
| GET | `/images/<file>` | Returns a lesson image, or "Image not found!" |

## Middleware

- **express.json** – I use it to read the JSON body of requests.
- **CORS** – I added this so my front end on GitHub Pages can call the API.
- **Logger** – it prints every request (method, URL and time) in the console.
- **Static images** – it serves the images in `public/images`, and sends an error message if the image does not exist.
- **404** – it sends "Page not found!" for routes that do not exist.
- **Error handler** – it sends `{ "error": "Server Error" }` if something goes wrong.

## How to run it locally (optional)

My front end already uses the live back end on Render, so you do not need to run this to use the site. If you want to run the server yourself:

1. Install the packages:
   ```
   npm install
   ```
2. In your own MongoDB Atlas, create a database called `after_school_classes` and import `lesson.json` and `teacher.json` (from the `database/` folder of my submission) into collections called `lesson` and `teacher`. The `order` collection is created automatically when the first order is saved.
3. Copy `.env.example` to `.env` and put your Atlas connection string in `MONGODB_URI`.
4. Start the server:
   ```
   npm run dev
   ```
5. Open http://localhost:3000/lessons
6. To make the front end use it, change `serverURL` in the front end's `app.js` to `http://localhost:3000`.

On Render I use `npm start` as the start command, and I set `MONGODB_URI` as an environment variable there.
