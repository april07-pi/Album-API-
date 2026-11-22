import { ChecklistItem, SongRecord } from '../types/album';

export const SEED_ALBUM_NAME = 'Graduation';

export const SEED_SONGS: SongRecord[] = [
  { id: '1', name: 'Good Morning', rate: '9' },
  { id: '2', name: 'Stronger', rate: '10' },
  { id: '3', name: 'Flashing Lights', rate: '10' },
  { id: '4', name: 'Homecoming', rate: '8' },
];

export const MOCKAPI_SEED_SNIPPETS: SongRecord[] = [
  { id: '1', name: 'Good Morning', rate: '9' },
  { id: '2', name: 'Stronger', rate: '10' },
  { id: '3', name: 'Flashing Lights', rate: '10' },
];

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: 'setup-project',
    phase: 'Setup',
    title: 'Create project & Album resource on mockapi.io',
    detail: 'Resource named Album with fields id, name, and rate all set to type string.',
    completed: false,
  },
  {
    id: 'setup-songs',
    phase: 'Setup',
    title: 'Add at least 3 songs in the Data tab',
    detail: 'Each JSON object includes string values for id, name, and rate.',
    completed: false,
  },
  {
    id: 'setup-endpoint',
    phase: 'Setup',
    title: 'Paste your personal API_ENDPOINT into mockapi.py',
    detail: 'Replace PASTE_YOUR_MOCKAPI_URL_HERE with your own mockapi.io Album URL.',
    completed: false,
  },
  {
    id: 'verify-get',
    phase: 'Script & Verification',
    title: 'GET returns song list and status code 200',
    detail: 'Confirms baseline read request succeeds with .raise_for_status().',
    completed: false,
  },
  {
    id: 'verify-post',
    phase: 'Script & Verification',
    title: 'POST returns status code 201 and new song data',
    detail: 'Passes new song dictionary via json= parameter without removing the TODO comment.',
    completed: false,
  },
  {
    id: 'verify-put',
    phase: 'Script & Verification',
    title: 'PUT returns status code 200 and updated song data',
    detail: 'Targets an existing record by appending /{id} to API_ENDPOINT.',
    completed: false,
  },
  {
    id: 'verify-delete',
    phase: 'Script & Verification',
    title: 'DELETE returns 200 and follow-up GET returns an HTTP error',
    detail: 'Deletes the target id and verifies a subsequent GET on that id raises HTTPError (404).',
    completed: false,
  },
  {
    id: 'submit-script',
    phase: 'Submission',
    title: 'Prepare completed mockapi.py file',
    detail: 'Confirm all TODO comments remain intact above your implementation.',
    completed: false,
  },
  {
    id: 'submit-screenshot',
    phase: 'Submission',
    title: 'Capture screenshot of mockapi.io Data tab',
    detail: 'Shows final list of songs after POST, PUT, and DELETE have executed.',
    completed: false,
  },
];
