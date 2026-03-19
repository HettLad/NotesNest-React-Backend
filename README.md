# NotesNest Node.js Backend

Converted from PHP to Node.js with MongoDB.

## Setup

1.  **Install Dependencies:**
    ```bash
    cd backend
    npm install
    ```

2.  **Environment Variables:**
    Update `.env` with your MongoDB URI and JWT Secret.

3.  **Seed Database (Optional):**
    This will clear your database and populate it with initial data from the original SQL schema.
    ```bash
    node seed.js
    ```

4.  **Run Server:**
    ```bash
    node index.js
    ```

## Endpoints

-   Auth: `POST /api/auth/login`, `POST /api/auth/register`
-   Notes: `GET /api/notes/getNotes`, `GET /api/notes/getNote`, `POST /api/notes/upload`
-   Users: `GET /api/users/profile`, `POST /api/users/deleteUser`
-   Ratings: `POST /api/ratings/addRating`, `GET /api/ratings/getRatings`
-   Subjects: `GET /api/subjects/getSubjects`
