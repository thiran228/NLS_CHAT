from sqlalchemy.orm import Session
from app.db.schema import User

class UserService:
    def __init__(self, session: Session):
        self.session = session

    def list_users(self) -> list[User]:
        return self.session.query(User).all()

    def create_user(self, user_data) -> User:
        new_user = User(name=user_data.name, email=user_data.email)
        self.session.add(new_user)
        self.session.commit()
        self.session.refresh(new_user)
        return new_user

    def get_user(self, user_id: int) -> User | None:
        return self.session.query(User).filter(User.id == user_id).first()

    def update_user(self, user_id: int, user_data) -> User | None:
        user = self.get_user(user_id)
        if not user:
            return None
        user.name = user_data.name
        user.email = user_data.email
        self.session.commit()
        self.session.refresh(user)
        return user

    def delete_user(self, user_id: int) -> bool:
        user = self.get_user(user_id)
        if not user:
            return False
        self.session.delete(user)
        self.session.commit()
        return True