"""
Facebook Campaign Module
Handles campaign creation and publishing to Facebook
"""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
import httpx
import uuid
import csv
import io

router = APIRouter(prefix="/publish", tags=["Campaign Publishing"])

FB_API_URL = "https://graph.facebook.com/v24.0"


class CampaignPublishRequest(BaseModel):
    campaign_data: Dict[str, Any]
    access_token: str
    ad_account_id: str
    page_id: str
    media_id: str
    media_type: str  # 'image' or 'video'
    objective: Optional[str] = "OUTCOME_TRAFFIC"
    budget: Optional[int] = 2000  # Increased for safety (e.g., ~$20 or ₹200) to meet minimums
    targeting: Optional[Dict[str, Any]] = None


class CampaignPublishResponse(BaseModel):
    success: bool
    campaign_id: str
    adset_id: str
    ad_id: str
    creative_id: str
    message: str


async def create_campaign_helper(
    client: httpx.AsyncClient,
    access_token: str,
    ad_account_id: str,
    page_id: str,
    headline: str,
    ad_copy: str,
    media_id: str,
    media_type: str,
    objective: str = "OUTCOME_TRAFFIC",
    budget: int = 1000,
    targeting: dict = None
):
    print(f"🚀 STARTING CAMPAIGN CREATION")
    campaign_name = f"Campaign - {headline[:30]}"
    
    # Step 1: Create Campaign
    campaign_response = await client.post(
        f"{FB_API_URL}/act_{ad_account_id}/campaigns",
        params={"access_token": access_token},
        json={
            "name": campaign_name,
            "objective": objective,
            "status": "PAUSED",
            "special_ad_categories": [],
            "is_adset_budget_sharing_enabled": False
        }
    )
    
    if campaign_response.status_code not in [200, 201]:
        print(f"❌ FAILED TO CREATE CAMPAIGN: {campaign_response.text}")
        raise Exception(f"Failed to create campaign: {campaign_response.text}")
    
    campaign_data = campaign_response.json()
    campaign_id = campaign_data.get("id")
    print(f"✅ Campaign Created: {campaign_id}")
    
    # Step 2: Create Ad Set
    targeting = targeting or {
        "geo_locations": {"countries": ["US"]},
        "age_min": 18,
        "age_max": 65
    }
    
    adset_response = await client.post(
        f"{FB_API_URL}/act_{ad_account_id}/adsets",
        params={"access_token": access_token},
        json={
            "name": f"AdSet - {headline[:30]}",
            "campaign_id": campaign_id,
            "daily_budget": budget,
            "billing_event": "IMPRESSIONS",
            "optimization_goal": "LINK_CLICKS",
            "bid_strategy": "LOWEST_COST_WITHOUT_CAP",
            "targeting": targeting,
            "status": "PAUSED"
        }
    )
    
    if adset_response.status_code not in [200, 201]:
        print(f"❌ FAILED TO CREATE AD SET: {adset_response.text}")
        raise Exception(f"Failed to create ad set: {adset_response.text}")
    
    adset_data = adset_response.json()
    adset_id = adset_data.get("id")
    print(f"✅ Ad Set Created: {adset_id}")
    
    # Step 3: Create Ad Creative
    if media_type == "image":
        creative_payload = {
            "name": f"Creative - {headline[:30]}",
            "object_story_spec": {
                "page_id": page_id,
                "link_data": {
                    "image_hash": media_id,
                    "link": "https://www.facebook.com",
                    "message": ad_copy,
                    "name": headline,
                    "call_to_action": {"type": "LEARN_MORE"}
                }
            }
        }
    else:  # video
        creative_payload = {
            "name": f"Creative - {headline[:30]}",
            "object_story_spec": {
                "page_id": page_id,
                "video_data": {
                    "video_id": media_id,
                    "title": headline,
                    "message": ad_copy,
                    "call_to_action": {
                        "type": "LEARN_MORE",
                        "value": {"link": "https://www.facebook.com"}
                    }
                }
            }
        }
    
    creative_response = await client.post(
        f"{FB_API_URL}/act_{ad_account_id}/adcreatives",
        params={"access_token": access_token},
        json=creative_payload
    )
    
    if creative_response.status_code not in [200, 201]:
        print(f"❌ FAILED TO CREATE AD CREATIVE: {creative_response.text}")
        raise Exception(f"Failed to create ad creative: {creative_response.text}")
    
    creative_data = creative_response.json()
    creative_id = creative_data.get("id")
    
    # Step 4: Create Ad
    ad_response = await client.post(
        f"{FB_API_URL}/act_{ad_account_id}/ads",
        params={"access_token": access_token},
        json={
            "name": f"Ad - {headline[:30]}",
            "adset_id": adset_id,
            "creative": {"creative_id": creative_id},
            "status": "PAUSED"
        }
    )
    
    if ad_response.status_code not in [200, 201]:
        raise Exception(f"Failed to create ad: {ad_response.text}")
    
    ad_data = ad_response.json()
    ad_id = ad_data.get("id")
    
    return {
        "campaign_id": campaign_id,
        "adset_id": adset_id,
        "ad_id": ad_id,
        "creative_id": creative_id
    }


@router.post("", response_model=CampaignPublishResponse)
async def publish_campaign(request: CampaignPublishRequest):
    """
    Create and publish a complete Facebook ad campaign
    """
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            headline = request.campaign_data.get("headline", "")
            ad_copy = request.campaign_data.get("ad_copy", "")
            
            result = await create_campaign_helper(
                client=client,
                access_token=request.access_token,
                ad_account_id=request.ad_account_id,
                page_id=request.page_id,
                headline=headline,
                ad_copy=ad_copy,
                media_id=request.media_id,
                media_type=request.media_type,
                objective=request.objective,
                budget=request.budget,
                targeting=request.targeting
            )
            
            return CampaignPublishResponse(
                success=True,
                campaign_id=result["campaign_id"],
                adset_id=result["adset_id"],
                ad_id=result["ad_id"],
                creative_id=result["creative_id"],
                message=f"Campaign created successfully! Campaign ID: {result['campaign_id']}"
            )
            
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Publishing error: {str(e)}")


@router.post("/csv-launch")
async def launch_campaign_from_csv(
    access_token: str = Form(...),
    ad_account_id: str = Form(...),
    page_id: str = Form(...),
    file: UploadFile = File(...)
):
    """
    Upload a CSV file to launch one or multiple campaigns.
    Expected CSV columns: headline, ad_copy, media_id, media_type, [budget]
    """
    try:
        contents = await file.read()
        decoded = contents.decode('utf-8')
        
        # Determine delimiter (comma or tab)
        try:
            dialect = csv.Sniffer().sniff(decoded[:4096])
            delimiter = dialect.delimiter
        except:
            # Fallback to comma if sniffing fails
            delimiter = ','
            
        csv_reader = csv.DictReader(io.StringIO(decoded), delimiter=delimiter)
        
        results = []
        errors = []
        
        async with httpx.AsyncClient(timeout=120.0) as client:
            for row in csv_reader:
                # Support both simple keys (headline) and standard FB keys (Title)
                headline = row.get("headline") or row.get("Title") or row.get("Campaign Name", "Untitled Campaign")
                ad_copy = row.get("ad_copy") or row.get("Body") or row.get("Link Description", "")
                
                # Media ID extraction
                media_id = row.get("media_id") or row.get("Image Hash") or row.get("Video ID")
                
                # Clean up Video ID if it has 'v:' prefix (common in some FB exports)
                if media_id and str(media_id).startswith('v:'):
                    media_id = media_id.replace('v:', '')
                
                # Determine media type automatically if using standard columns
                media_type = row.get("media_type", "image")
                if not row.get("media_type"):
                    if row.get("Video ID"):
                        media_type = "video"
                    elif row.get("Image Hash"):
                        media_type = "image"
                
                # Budget extraction (default 100000 -> ~1000 currency units, satisfying min ~990)
                budget_str = row.get("budget") or row.get("Campaign Daily Budget") or row.get("Ad Set Daily Budget") or "100000"
                
                # Clean up budget string (remove currency symbols if any)
                if budget_str:
                    budget_str = ''.join(filter(str.isdigit, str(budget_str)))
                
                if not budget_str: 
                    budget_str = "100000"

                # Extract Targeting
                countries = row.get("Countries", "US").split(',') if row.get("Countries") else ["US"]
                age_min_str = row.get("Age Min", "18")
                age_max_str = row.get("Age Max", "65")
                
                try:
                    age_min = int(age_min_str)
                    age_max = int(age_max_str)
                except:
                    age_min = 18
                    age_max = 65

                custom_targeting = {
                    "geo_locations": {"countries": [c.strip() for c in countries]},
                    "age_min": age_min,
                    "age_max": age_max
                }

                if not all([headline, ad_copy, media_id]):
                    # Check leniently if at least media_id is present
                    if not media_id:
                        errors.append(f"Missing media_id/Image Hash in row: {row}")
                        continue
                    if not headline:
                        headline = "New Campaign"
                    if not ad_copy:
                        ad_copy = row.get("Link Description") or "Check this out"
                
                try:
                    budget = int(budget_str)
                    res = await create_campaign_helper(
                        client=client,
                        access_token=access_token,
                        ad_account_id=ad_account_id,
                        page_id=page_id,
                        headline=headline,
                        ad_copy=ad_copy,
                        media_id=media_id,
                        media_type=media_type,
                        budget=budget,
                        targeting=custom_targeting
                    )
                    results.append(res)
                except Exception as e:
                    errors.append(f"Failed for row {headline}: {str(e)}")
        
        return {
            "success": True,
            "created_campaigns": len(results),
            "results": results,
            "errors": errors
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"CSV processing failed: {str(e)}")


@router.get("/campaign/{campaign_id}/status")
async def get_campaign_status(campaign_id: str, access_token: str):
    """
    Get the status of a published campaign
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"{FB_API_URL}/{campaign_id}",
                params={
                    "access_token": access_token,
                    "fields": "id,name,status,objective,created_time"
                }
            )
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to fetch campaign: {response.text}"
                )
            
            return response.json()
            
    except httpx.RequestError as e:
        raise HTTPException(status_code=500, detail=f"Request error: {str(e)}")
