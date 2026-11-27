AlbumAPI Lab — Music Album REST API Workbench

An interactive REST API learning environment for practising HTTP requests against a Music Album resource. The application includes a built-in simulator, support for connecting to a MockAPI endpoint, request logging and a Python script generator.

Project Overview

AlbumAPI Lab helps learners understand how applications communicate with APIs by allowing them to perform and inspect common HTTP operations.

Users can practise API operations without immediately needing an external API service, then switch to live mode to connect to their own MockAPI resource.

Features

- REST API simulator: Practise requests using a built-in music album dataset.
- GET: Retrieve all songs or an individual song.
- POST: Create a new song.
- PUT: Update an existing song.
- DELETE: Remove a song.
- Live API mode: Connect to a configured MockAPI endpoint.
- Request logging: Review request methods, URLs, status codes, response data and execution times.
- Python script generator: Configure and download a "mockapi.py" script.
- Learning checklist: Track practical API verification steps.
- Browser storage: Preserve simulator data and selected settings using localStorage.
- Request sequence: Run a guided series of API operations, including a follow-up GET to verify deletion.

Technology Stack

Technology| Purpose
React 19| User interface
TypeScript| Type-safe application logic
Vite| Development server and build tooling
Tailwind CSS 4| Styling
Lucide React| Icons
Motion| Interface animation
Python| Generated API request script
MockAPI| External API testing

Understanding the HTTP Methods

Method| Purpose| Typical success status
GET| Retrieve data| 200 OK
POST| Create a resource| 201 Created
PUT| Update a resource| 200 OK
DELETE| Delete a resource| 200 OK

The simulator also demonstrates a "404 Not Found" response when a requested song does not exist.

Project Structure

Album-API-/
├── src/
│   ├── components/
│   │   ├── ChecklistAndSetupPanel.tsx
│   │   ├── ScriptBuilderPanel.tsx
│   │   ├── TopBar.tsx
│   │   └── WorkbenchPanel.tsx
│   ├── data/
│   │   └── seedAlbum.ts
│   ├── types/
│   │   └── album.ts
│   ├── utils/
│   │   └── pythonGenerator.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts

Getting Started

Requirements

- Node.js
- npm
- A web browser

Installation

Clone the repository:

git clone https://github.com/april07-pi/Album-API-.git

Enter the project directory:

cd Album-API-

Install dependencies:

npm install

Start the development server:

npm run dev

Open the local address displayed in your terminal.

Available Commands

npm run dev
npm run build
npm run preview
npm run lint

Using Live MockAPI Mode

1. Create a Music Album resource in MockAPI.
2. Copy the resource endpoint.
3. Open AlbumAPI Lab.
4. Switch from Simulator mode to Live API mode.
5. Enter your MockAPI endpoint.
6. Test GET, POST, PUT and DELETE requests.

The endpoint should point to the relevant Album resource.

Python Script Generator

The application includes a Python script generator that creates a downloadable "mockapi.py" file.

It helps learners understand how Python can send HTTP requests to an API and process responses.

Learning Outcomes

This project demonstrates practical experience with:

- REST API fundamentals.
- HTTP request methods and response codes.
- JSON request and response data.
- React state management.
- TypeScript interfaces and types.
- Browser localStorage.
- Fetch API integration.
- Python request generation.
- Error handling and API testing.

Current Limitations

- Simulator data is local to the browser.
- Live API operations require a valid external MockAPI endpoint.
- Browser storage is not a central database.
- The generated Python script must be run separately in a Python environment.
- API availability depends on the external service.

Future Improvements

- Add automated API tests.
- Improve request validation and error reporting.
- Add response-time analytics.
- Add more API resource examples.
- Expand Python learning exercises.
- Introduce persistent backend storage.

Author

Nokwazi Nobuhle Xaba

IT Student | Full-Stack Development | Technology Founder in Progress

GitHub: https://github.com/april07-pi

---

Built as a practical learning project exploring REST APIs, React, TypeScript and Python.
