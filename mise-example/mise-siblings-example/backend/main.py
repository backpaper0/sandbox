from fastapi import FastAPI

app = FastAPI()


@app.get("/api/hello")
def say_hello():
    return {"content": "Hello World"}
