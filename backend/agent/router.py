"""
Agent Router
FastAPI endpoints for AI agent interactions
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from agent.campaign_agent import generate_campaign

router = APIRouter(prefix="/agent", tags=["AI Agent"])


class CampaignPreviewRequest(BaseModel):
    campaign_id: Optional[str] = None
    user_instructions: str = ""
    objective: Optional[str] = "engagement"
    target_audience: Optional[str] = "general audience"
    headline: Optional[str] = None
    ad_copy: Optional[str] = None
    creative_description: Optional[str] = None
    messages: Optional[List[str]] = None
    thread_id: Optional[str] = None


@router.post("/preview")
async def create_or_modify_campaign(request: CampaignPreviewRequest):
    """
    Generate new campaign content or modify existing campaign based on user instructions
    """
    try:
        # Prepare existing state if this is a modification
        existing_state = None
        if request.headline or request.ad_copy:
            # This is a modification request
            from langchain_core.messages import HumanMessage, AIMessage
            
            # Reconstruct messages from the messages list
            messages = []
            if request.messages:
                for msg in request.messages:
                    if msg.startswith("User:"):
                        messages.append(HumanMessage(content=msg.replace("User:", "").strip()))
                    elif msg.startswith("Agent:"):
                        messages.append(AIMessage(content=msg.replace("Agent:", "").strip()))
            
            existing_state = {
                "messages": messages,
                "campaign_id": request.campaign_id or request.thread_id,
                "headline": request.headline or "",
                "ad_copy": request.ad_copy or "",
                "creative_description": request.creative_description or "",
                "user_instructions": request.user_instructions,
                "objective": request.objective or "engagement",
                "target_audience": request.target_audience or "general audience"
            }
        
        # Generate or modify campaign
        result = await generate_campaign(
            campaign_id=request.campaign_id or request.thread_id,
            user_instructions=request.user_instructions,
            objective=request.objective or "engagement",
            target_audience=request.target_audience or "general audience",
            existing_state=existing_state
        )
        
        return {"data": result}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")
