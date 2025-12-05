"""
Campaign Agent Module
LangGraph-based AI agent for campaign creation and modification
"""
from typing import TypedDict, Annotated, Sequence
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from config import Config
import operator
import uuid


class CampaignState(TypedDict):
    """State for campaign creation workflow"""
    messages: Annotated[Sequence[BaseMessage], operator.add]
    campaign_id: str
    headline: str
    ad_copy: str
    creative_description: str
    user_instructions: str
    objective: str
    target_audience: str


def create_campaign_agent():
    """
    Create a LangGraph agent for campaign creation and modification
    """
    # Initialize OpenAI LLM
    llm = ChatOpenAI(
        model="gpt-4o-mini",
        api_key=Config.OPENAI_API_KEY,
        temperature=0.2
    )
    
    # Define agent workflow
    def generate_campaign_content(state: CampaignState) -> CampaignState:
        """
        Generate or modify campaign content based on user instructions
        """
        messages = state.get("messages", [])
        user_instructions = state.get("user_instructions", "")
        objective = state.get("objective", "engagement")
        target_audience = state.get("target_audience", "general audience")
        
        # Check if this is initial generation or modification
        is_modification = len(messages) > 0 and state.get("headline")
        
        if is_modification:
            # User wants to modify existing content
            system_prompt = f"""You are an expert Facebook Ads copywriter. The user has an existing ad campaign and wants to make modifications.

Current Campaign:
- Headline: {state.get('headline', 'N/A')}
- Ad Copy: {state.get('ad_copy', 'N/A')}
- Creative Description: {state.get('creative_description', 'N/A')}

User's modification request: {user_instructions}

Please generate ONLY the updated content based on the user's request. Keep what they like and modify what they want changed.
Respond in exactly this format:
HEADLINE: [your headline here]
AD_COPY: [your ad copy here]
CREATIVE_DESCRIPTION: [your creative description here]

Make the modifications professional, engaging, and aligned with Facebook ads best practices."""
        else:
            # Initial generation
            system_prompt = f"""You are an expert Facebook Ads copywriter. Create compelling ad content for a campaign.

Campaign Details:
- Objective: {objective}
- Target Audience: {target_audience}
- User Instructions: {user_instructions if user_instructions else 'Create engaging ad content'}

Generate professional, engaging ad content that follows Facebook advertising best practices.
Respond in exactly this format:
HEADLINE: [catchy headline, max 40 characters]
AD_COPY: [engaging ad copy, 2-3 sentences, max 125 characters]
CREATIVE_DESCRIPTION: [description of what the creative should convey, 1 sentence]

Make it persuasive, clear, and action-oriented."""
        
        # Call LLM
        response = llm.invoke([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_instructions if user_instructions else "Generate initial campaign content"}
        ])
        
        # Parse response
        content = response.content
        
        # Extract headline, ad_copy, and creative_description
        headline = ""
        ad_copy = ""
        creative_description = ""
        
        lines = content.split("\n")
        for line in lines:
            if line.startswith("HEADLINE:"):
                headline = line.replace("HEADLINE:", "").strip()
            elif line.startswith("AD_COPY:"):
                ad_copy = line.replace("AD_COPY:", "").strip()
            elif line.startswith("CREATIVE_DESCRIPTION:"):
                creative_description = line.replace("CREATIVE_DESCRIPTION:", "").strip()
        
        # Update state
        updated_messages = list(messages)
        updated_messages.append(HumanMessage(content=user_instructions if user_instructions else "Generate campaign"))
        updated_messages.append(AIMessage(content=f"Generated campaign content:\n\nHeadline: {headline}\n\nAd Copy: {ad_copy}\n\nCreative: {creative_description}"))
        
        return {
            **state,
            "messages": updated_messages,
            "headline": headline,
            "ad_copy": ad_copy,
            "creative_description": creative_description
        }
    
    # Build graph
    workflow = StateGraph(CampaignState)
    # Add nodes
    workflow.add_node("generate", generate_campaign_content)
    # Set entry point
    workflow.set_entry_point("generate")
    # Add edge to end
    workflow.add_edge("generate", END)
    # Compile
    app = workflow.compile()
    
    return app


# Create singleton instance
campaign_agent = create_campaign_agent()


async def generate_campaign(
    campaign_id: str = None,
    user_instructions: str = "",
    objective: str = "engagement",
    target_audience: str = "general audience",
    existing_state: dict = None
) -> dict:
    """
    Generate or modify campaign content using the agent
    """
    # Create initial state
    if existing_state:
        state = existing_state
        state["user_instructions"] = user_instructions
    else:
        state = {
            "messages": [],
            "campaign_id": campaign_id or str(uuid.uuid4()),
            "headline": "",
            "ad_copy": "",
            "creative_description": "",
            "user_instructions": user_instructions,
            "objective": objective,
            "target_audience": target_audience
        }
    
    # Run agent
    result = campaign_agent.invoke(state)
    
    # Format messages for frontend
    messages_list = []
    for msg in result.get("messages", []):
        if isinstance(msg, HumanMessage):
            messages_list.append(f"User: {msg.content}")
        elif isinstance(msg, AIMessage):
            messages_list.append(f"Agent: {msg.content}")
        else:
            messages_list.append(str(msg.content))
    
    return {
        "campaign_id": result.get("campaign_id"),
        "headline": result.get("headline", ""),
        "ad_copy": result.get("ad_copy", ""),
        "creative_description": result.get("creative_description", ""),
        "messages": messages_list,
        "objective": result.get("objective", objective),
        "target_audience": result.get("target_audience", target_audience)
    }
