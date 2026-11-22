import { HttpMethod, ScriptConfig } from '../types/album';

export function buildFullMockApiScript(config: ScriptConfig): string {
  const endpoint = config.apiEndpoint.trim() || 'PASTE_YOUR_MOCKAPI_URL_HERE';
  const postName = config.postName.trim() || 'I Wonder';
  const postRate = config.postRate.trim() || '9';
  const putId = config.putId.trim() || '1';
  const putName = config.putName.trim() || 'Good Morning (Remastered)';
  const putRate = config.putRate.trim() || '10';
  const deleteId = config.deleteId.trim() || '2';

  return `import requests

API_ENDPOINT = "${endpoint}"

# --- GET: Retrieve all songs from the Album resource ---
print("=== GET: Fetch All Songs ===")
try:
    response = requests.get(API_ENDPOINT)
    response.raise_for_status()
    print("Status Code:", response.status_code)
    songs = response.json()
    print("Songs:", songs)
except requests.exceptions.RequestException as error:
    print("GET request failed:", error)


# --- POST: Create a new song ---
# TODO: Write the code to create a new song on the API using requests.post() and the json= parameter.
print("\\n=== POST: Create a New Song ===")
new_song = {
    "name": "${escapePyString(postName)}",
    "rate": "${escapePyString(postRate)}"
}
try:
    post_response = requests.post(API_ENDPOINT, json=new_song)
    post_response.raise_for_status()
    print("Status Code:", post_response.status_code)
    created_song = post_response.json()
    print("Created Song:", created_song)
except requests.exceptions.RequestException as error:
    print("POST request failed:", error)


# --- PUT: Replace an existing song's data ---
# TODO: Write the code to replace an existing song's data by appending its id to API_ENDPOINT and using requests.put().
print("\\n=== PUT: Update an Existing Song ===")
song_id_to_update = "${escapePyString(putId)}"
put_url = f"{API_ENDPOINT}/{song_id_to_update}"
updated_song = {
    "name": "${escapePyString(putName)}",
    "rate": "${escapePyString(putRate)}"
}
try:
    put_response = requests.put(put_url, json=updated_song)
    put_response.raise_for_status()
    print("Status Code:", put_response.status_code)
    print("Updated Song:", put_response.json())
except requests.exceptions.RequestException as error:
    print("PUT request failed:", error)


# --- DELETE: Remove a song and verify it no longer exists ---
# TODO: Write the code to remove a song from the API using requests.delete(), then run a follow-up GET on that id to confirm an HTTP error.
print("\\n=== DELETE: Remove a Song ===")
song_id_to_delete = "${escapePyString(deleteId)}"
delete_url = f"{API_ENDPOINT}/{song_id_to_delete}"
try:
    delete_response = requests.delete(delete_url)
    delete_response.raise_for_status()
    print("Status Code:", delete_response.status_code)
    print("Deleted Song:", delete_response.json())
except requests.exceptions.RequestException as error:
    print("DELETE request failed:", error)

print("\\n=== VERIFY DELETE: Follow-up GET on Deleted ID ===")
try:
    verify_response = requests.get(delete_url)
    verify_response.raise_for_status()
    print("Unexpectedly found song:", verify_response.json())
except requests.exceptions.RequestException as error:
    print("Confirmed HTTP error on deleted song:", error)
`;
}

export function buildSingleRequestSnippet(
  method: HttpMethod,
  endpoint: string,
  targetId: string,
  name: string,
  rate: string
): string {
  const baseUrl = endpoint.trim() || 'https://<project>.mockapi.io/Album';
  const cleanId = targetId.trim();

  if (method === 'GET') {
    const url = cleanId ? `${baseUrl}/${cleanId}` : baseUrl;
    return `try:
    response = requests.get("${url}")
    response.raise_for_status()
    print("Status Code:", response.status_code)
    print("Data:", response.json())
except requests.exceptions.RequestException as error:
    print("Request failed:", error)`;
  }

  if (method === 'POST') {
    return `payload = {"name": "${escapePyString(name)}", "rate": "${escapePyString(rate)}"}
try:
    response = requests.post("${baseUrl}", json=payload)
    response.raise_for_status()
    print("Status Code:", response.status_code)
    print("Created:", response.json())
except requests.exceptions.RequestException as error:
    print("Request failed:", error)`;
  }

  if (method === 'PUT') {
    const url = `${baseUrl}/${cleanId || '1'}`;
    return `payload = {"name": "${escapePyString(name)}", "rate": "${escapePyString(rate)}"}
try:
    response = requests.put("${url}", json=payload)
    response.raise_for_status()
    print("Status Code:", response.status_code)
    print("Updated:", response.json())
except requests.exceptions.RequestException as error:
    print("Request failed:", error)`;
  }

  const url = `${baseUrl}/${cleanId || '1'}`;
  return `try:
    response = requests.delete("${url}")
    response.raise_for_status()
    print("Status Code:", response.status_code)
    print("Deleted:", response.json())
except requests.exceptions.RequestException as error:
    print("Request failed:", error)`;
}

function escapePyString(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}
