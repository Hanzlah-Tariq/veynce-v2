from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # The only website allowed to call this API.
    cors_origin: str = "http://localhost:5173"


settings = Settings()
