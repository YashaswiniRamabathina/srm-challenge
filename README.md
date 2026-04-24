# SRM Full Stack Engineering Challenge

This project includes:
- REST API: `POST /bfhl`
- Frontend: single-page app to test and display API responses
- Deploy-ready config for Vercel

## Tech Stack
- Node.js
- Express
- Vanilla HTML/CSS/JS frontend

## Local Setup
1. Install dependencies:
   - `npm install`
2. (Optional) Set identity fields:
   - `USER_ID=yourname_ddmmyyyy`
   - `EMAIL_ID=your.college.email@domain`
   - `COLLEGE_ROLL_NUMBER=your_roll_number`
3. Start app:
   - `npm start`
4. Open:
   - `http://localhost:3000`

## API Contract
`POST /bfhl`

Request body:
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

Response includes:
- `user_id`
- `email_id`
- `college_roll_number`
- `hierarchies`
- `invalid_entries`
- `duplicate_edges`
- `summary`

## Test
Run:
- `npm test`

## Deploy (Vercel)
1. Push this repo to GitHub.
2. Import repo in Vercel.
3. Add environment variables in Vercel project settings:
   - `USER_ID`
   - `EMAIL_ID`
   - `COLLEGE_ROLL_NUMBER`
4. Deploy.

Your final links for submission:
- API base URL: `https://<your-domain>` (evaluator calls `/bfhl`)
- Frontend URL: `https://<your-domain>/`
- Public GitHub repo URL
