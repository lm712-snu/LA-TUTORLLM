from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
from agents.math_agent import MathAgent
from agents.visualization_agent import VisualizationAgent
from agents.verification_agent import VerificationAgent
import base64
import io

app = FastAPI(title="Linear Algebra Tutor API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-frontend.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize agents
math_agent = MathAgent()
viz_agent = VisualizationAgent()
verification_agent = VerificationAgent()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    api_key: str

class ChatResponse(BaseModel):
    message: str
    visualizations: Optional[List[Dict[str, Any]]] = None
    latex_expressions: Optional[List[str]] = None
    verified: bool = False

class VisualizationRequest(BaseModel):
    expression: str
    dimension: Optional[int] = None
    type: str = "2d"  # 2d, 3d, nd

class VerificationRequest(BaseModel):
    statement: str
    context: Optional[Dict[str, Any]] = None

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Process with math agent
        math_response = await math_agent.process(
            messages=[msg.dict() for msg in request.messages],
            api_key=request.api_key
        )
        
        # Verify mathematical correctness
        verification = await verification_agent.verify(
            statement=math_response["content"],
            context={"dimension": "n"}
        )
        
        # Generate visualizations if applicable
        visualizations = []
        if "vector" in math_response["content"].lower() or "matrix" in math_response["content"].lower():
            viz = await viz_agent.generate(
                expression=math_response["content"],
                dimension=math_response.get("dimension", 3)
            )
            visualizations.append(viz)
        
        # Extract LaTeX expressions
        latex_exprs = math_agent.extract_latex(math_response["content"])
        
        return ChatResponse(
            message=math_response["content"],
            visualizations=visualizations,
            latex_expressions=latex_exprs,
            verified=verification["is_correct"]
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/visualize")
async def visualize(request: VisualizationRequest):
    try:
        visualization = await viz_agent.generate(
            expression=request.expression,
            dimension=request.dimension,
            viz_type=request.type
        )
        return visualization
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/verify")
async def verify(request: VerificationRequest):
    try:
        result = await verification_agent.verify(
            statement=request.statement,
            context=request.context
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)