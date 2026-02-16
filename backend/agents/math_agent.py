from openai import OpenAI
import re
import json
from typing import List, Dict, Any, Optional
from .base_agent import BaseAgent

class MathAgent(BaseAgent):
    def __init__(self):
        super().__init__("Math Agent")
        self.client = None
        
    def _init_client(self, api_key: str):
        if not self.client:
            self.client = OpenAI(api_key=api_key)
    
    async def process(self, messages: List[Dict[str, str]], api_key: str, **kwargs) -> Dict[str, Any]:
        self._init_client(api_key)
        
        system_prompt = """You are a specialized Linear Algebra Math LLM that explains concepts in n-dimensions using proper LaTeX.

CRITICAL RULES:
1. EVERY mathematical expression MUST be in LaTeX format
2. Use $$ for displayed equations, $ for inline equations
3. Always explain concepts in terms of n-dimensions when relevant
4. Include visual descriptions for potential 3D rendering
5. Structure responses with clear sections

For vectors in ℝⁿ:
$$\\vec{v} = \\begin{pmatrix} v_1 & v_2 & \\cdots & v_n \\end{pmatrix}^T$$

For inner products:
$$\\vec{u} \\cdot \\vec{v} = \\sum_{i=1}^n u_i v_i$$

For matrices as transformations:
$$A: \\mathbb{R}^n \\to \\mathbb{R}^m, \\quad A \\in \\mathbb{R}^{m \\times n}$$

Response must be in JSON format with fields:
- content: The main explanation with LaTeX
- dimension: The dimension being discussed (n, 2, 3, etc.)
- concepts: List of key concepts mentioned
- has_visualization: Whether visualization is possible
"""

        messages_for_api = [
            {"role": "system", "content": system_prompt},
            *messages[-10:]  # Keep last 10 messages for context
        ]
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=messages_for_api,
                temperature=0.3,
                max_tokens=2000,
                response_format={"type": "json_object"}
            )
            
            result = json.loads(response.choices[0].message.content)
            
            # Ensure required fields
            if "content" not in result:
                result["content"] = response.choices[0].message.content
            
            # Extract dimension if not present
            if "dimension" not in result:
                result["dimension"] = self._extract_dimension(result["content"])
            
            # Extract concepts if not present
            if "concepts" not in result:
                result["concepts"] = self._extract_concepts(result["content"])
            
            return result
            
        except Exception as e:
            # Fallback to non-JSON response
            response = self.client.chat.completions.create(
                model="gpt-4-turbo-preview",
                messages=messages_for_api,
                temperature=0.3,
                max_tokens=2000
            )
            
            return {
                "content": response.choices[0].message.content,
                "dimension": self._extract_dimension(response.choices[0].message.content),
                "concepts": self._extract_concepts(response.choices[0].message.content),
                "has_visualization": True
            }
    
    def extract_latex(self, text: str) -> List[str]:
        """Extract LaTeX expressions from text"""
        patterns = [
            r'\$\$(.*?)\$\$',  # Display math
            r'\$(.*?)\$',       # Inline math
            r'\\\[(.*?)\\\]',   # LaTeX display
            r'\\\((.*?)\\\)'    # LaTeX inline
        ]
        
        expressions = []
        for pattern in patterns:
            matches = re.findall(pattern, text, re.DOTALL)
            expressions.extend(matches)
        
        return expressions
    
    def _extract_dimension(self, text: str) -> str:
        """Extract the dimension being discussed"""
        patterns = [
            r'ℝ\^(\d+|n|m)',
            r'(\d+)D',
            r'(\d+)-dimensional',
            r'n[- ]dimensions?'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(1) if match.groups() else "n"
        
        return "n"
    
    def _extract_concepts(self, text: str) -> List[str]:
        """Extract key concepts from text"""
        concepts = []
        keywords = [
            "vector", "matrix", "eigenvalue", "eigenvector", 
            "basis", "span", "linear transformation", "determinant",
            "inner product", "norm", "orthogonal", "projection"
        ]
        
        for keyword in keywords:
            if keyword.lower() in text.lower():
                concepts.append(keyword)
        
        return concepts
    
    async def validate(self, output: Any) -> bool:
        """Validate the mathematical content"""
        if isinstance(output, dict) and "content" in output:
            # Check for basic LaTeX validity
            latex_exprs = self.extract_latex(output["content"])
            return len(latex_exprs) > 0
        return False