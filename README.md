# Bitespeed Identity Reconciliation Server

This is a production-ready Node.js backend to solve the "Identity Reconciliation" problem.

## 🛠 Tech Stack
- **Node.js** & **Express.js** 
- **TypeScript**
- **Prisma ORM** (v6)
- **SQLite** database for easy local development

## 📦 Project Setup

### 1. Requirements
Ensure you have Node.js (v18+) installed.

### 2. Installation
Install dependencies:
```bash
npm install
```

### 3. Database Initialization
The project uses SQLite. Run following to setup your database schemas:
```bash
npx prisma migrate dev --name init
```

### 4. Running the Project
Start the development server with hot-reloading:
```bash
npm run dev
```

## 🌐 API Endpoints

### `POST /identify`
Attempts to reconcile user identities based on their email or phone number.

**Headers:**
`Content-Type: application/json`

**Body:**
```json
{
  "email": "mcfly@hillvalley.edu",
  "phoneNumber": "123456"
}
```

**Response (200 OK):**
```json
{
  "contact": {
    "primaryContatctId": 1,
    "emails": ["lorraine@hillvalley.edu", "mcfly@hillvalley.edu"],
    "phoneNumbers": ["1234567890", "123456"],
    "secondaryContactIds": [2]
  }
}
```

### Business Logic 🧠
- Returns the oldest relevant record as the `primary` contact.
- Links newer different credentials as `secondary` underneath the primary.
- Automatically merges two disjoint primary clusters into one if they are subsequently linked by a single request. 



## Testing

Open postman 
1. Method: Select POST 
2. URL: Enter http://localhost:3000/identify
3. Body Tab:
Click on the Body tab (below the URL bar).
Select the raw radio button.
On the far right of that row, change the text type from Text to JSON.

Test Case 1: Create a New Primary Contact
Paste this into the Postman body and click Send:
```
json
{
  "email": "lorraine@hillvalley.edu",
  "phoneNumber": "123456"
}
```
Expected Result: A new primary contact is created. Note the primaryContatctId.
Test Case 2: Link New Email (Same Phone)
Change the body to this and click Send:
```
json
{
  "email": "george@hillvalley.edu",
  "phoneNumber": "123456"
}
```
Expected Result: Since the phone number matches, it returns the same primaryContatctId from step 1, but now you'll see both emails in the array.
Test Case 3: Create a Separate Identity
Change the body to this and click Send:
```
json
{
  "email": "doc@brown.com",
  "phoneNumber": "888888"
}
```
Expected Result: This creates a new primaryContatctId because neither the email nor the phone matches the previous records.
Test Case 4: Merge Two Identities
Change the body to this and click Send:
```
json
{
  "email": "doc@brown.com",
  "phoneNumber": "123456"
}
```
Expected Result: This is the magic part! The system sees that this request matches "Doc Blue" (email) AND "Lorraine" (phone). It will merge them, making one of them (the newer one) a secondary of the older one. You will see one primary ID and all emails/phones combined.