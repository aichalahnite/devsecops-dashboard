from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GITHUB_API = "https://api.github.com"


async def github_request(url: str, token: str):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json"
    }
    async with httpx.AsyncClient() as client:
        response = await client.get(url, headers=headers)
        response.raise_for_status()
        return response.json()


@app.post("/workflows")
async def get_workflows(data: dict):
    owner = data["owner"]
    repo = data["repo"]
    token = data["token"]

    result = await github_request(
        f"{GITHUB_API}/repos/{owner}/{repo}/actions/runs",
        token
    )

    latest = result["workflow_runs"][0]

    return {
        "name": latest["name"],
        "status": latest["conclusion"],
        "created_at": latest["created_at"],
        "run_id": latest["id"]
    }


@app.post("/jobs")
async def get_jobs(data: dict):
    owner = data["owner"]
    repo = data["repo"]
    run_id = data["run_id"]
    token = data["token"]

    result = await github_request(
        f"{GITHUB_API}/repos/{owner}/{repo}/actions/runs/{run_id}/jobs",
        token
    )

    return result["jobs"]


@app.post("/code-scanning")
async def code_scanning(data: dict):
    owner = data["owner"]
    repo = data["repo"]
    token = data["token"]

    return await github_request(
        f"{GITHUB_API}/repos/{owner}/{repo}/code-scanning/alerts",
        token
    )


@app.post("/dependabot")
async def dependabot(data: dict):
    owner = data["owner"]
    repo = data["repo"]
    token = data["token"]

    return await github_request(
        f"{GITHUB_API}/repos/{owner}/{repo}/dependabot/alerts",
        token
    )
