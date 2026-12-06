from fastapi import APIRouter
from app.schemas import AssistantChatRequest, AssistantChatResponse
from app.services.assistant_service import generate_assistant_reply

router = APIRouter(prefix="/api/assistant", tags=["Assistant"])


@router.post("/chat", response_model=AssistantChatResponse)
async def chat_with_assistant(payload: AssistantChatRequest):
    return await generate_assistant_reply(
        message=payload.message,
        history=payload.history,
    )
