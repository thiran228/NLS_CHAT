from pydantic import BaseModel

class UserCreate(BaseModel):
    """Schema for creating a new user."""
    username: str
    email: str
    password: str
    
class UserRead(BaseModel):
    """Schema for reading user information."""
    id: int
    email: str