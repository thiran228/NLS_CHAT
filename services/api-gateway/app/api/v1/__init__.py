from fastapi import APIRouter
from .proxy import router as proxy_router

router = APIRouter()
router.include_router(proxy_router)