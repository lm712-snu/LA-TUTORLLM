import plotly.graph_objects as go
import plotly.express as px
import numpy as np
import sympy as sp
from typing import Dict, Any, Optional, List
import base64
import io
import json
from .base_agent import BaseAgent

class VisualizationAgent(BaseAgent):
    def __init__(self):
        super().__init__("Visualization Agent")
    
    async def generate(self, expression: str, dimension: Optional[int] = None, 
                      viz_type: str = "2d", **kwargs) -> Dict[str, Any]:
        """Generate visualization for mathematical expressions"""
        
        if dimension is None:
            dimension = 3
        
        if viz_type == "2d":
            return await self._generate_2d_visualization(expression)
        elif viz_type == "3d":
            return await self._generate_3d_visualization(expression, dimension)
        elif viz_type == "nd":
            return await self._generate_nd_visualization(expression, dimension)
        else:
            return {"error": f"Unsupported visualization type: {viz_type}"}
    
    async def _generate_2d_visualization(self, expression: str) -> Dict[str, Any]:
        """Generate 2D visualization for vectors/matrices"""
        
        # Create sample vector visualization
        fig = go.Figure()
        
        # Add origin
        fig.add_trace(go.Scatter(
            x=[0], y=[0],
            mode='markers',
            marker=dict(size=10, color='black'),
            name='Origin'
        ))
        
        # Add some sample vectors
        vectors = [
            ([1, 2], 'Vector v₁', 'red'),
            ([3, 1], 'Vector v₂', 'blue'),
            ([2, 3], 'Vector v₃', 'green')
        ]
        
        for vec, name, color in vectors:
            fig.add_trace(go.Scatter(
                x=[0, vec[0]], y=[0, vec[1]],
                mode='lines+markers',
                line=dict(color=color, width=3),
                marker=dict(size=8),
                name=name
            ))
        
        fig.update_layout(
            title="2D Vector Space Visualization",
            xaxis_title="x",
            yaxis_title="y",
            showlegend=True,
            width=600,
            height=500
        )
        
        # Convert to JSON for frontend
        return {
            "type": "2d",
            "data": fig.to_dict(),
            "config": {"responsive": True}
        }
    
    async def _generate_3d_visualization(self, expression: str, dimension: int) -> Dict[str, Any]:
        """Generate 3D visualization"""
        
        if dimension < 3:
            dimension = 3
        
        # Create 3D coordinate system
        fig = go.Figure()
        
        # Add axes
        axes_length = 5
        fig.add_trace(go.Scatter3d(
            x=[-axes_length, axes_length], y=[0, 0], z=[0, 0],
            mode='lines', line=dict(color='red', width=2), name='X-axis'
        ))
        fig.add_trace(go.Scatter3d(
            x=[0, 0], y=[-axes_length, axes_length], z=[0, 0],
            mode='lines', line=dict(color='green', width=2), name='Y-axis'
        ))
        fig.add_trace(go.Scatter3d(
            x=[0, 0], y=[0, 0], z=[-axes_length, axes_length],
            mode='lines', line=dict(color='blue', width=2), name='Z-axis'
        ))
        
        # Add some vectors
        vectors = [
            ([2, 3, 1], 'Vector v₁', 'red'),
            ([1, 2, 3], 'Vector v₂', 'blue'),
            ([3, 1, 2], 'Vector v₃', 'green')
        ]
        
        for vec, name, color in vectors:
            fig.add_trace(go.Scatter3d(
                x=[0, vec[0]], y=[0, vec[1]], z=[0, vec[2]],
                mode='lines+markers',
                line=dict(color=color, width=4),
                marker=dict(size=5),
                name=name
            ))
        
        fig.update_layout(
            title=f"3D Vector Space (Projected from {dimension}D)",
            scene=dict(
                xaxis_title='X',
                yaxis_title='Y',
                zaxis_title='Z'
            ),
            width=700,
            height=600
        )
        
        return {
            "type": "3d",
            "data": fig.to_dict(),
            "config": {"responsive": True}
        }
    
    async def _generate_nd_visualization(self, expression: str, dimension: int) -> Dict[str, Any]:
        """Generate n-dimensional concept visualization"""
        
        # For dimensions > 3, create a conceptual visualization
        fig = go.Figure()
        
        # Create parallel coordinates plot for n-dimensions
        if dimension > 10:
            dimension = 10  # Limit for visualization
        
        # Generate sample data points in n-dimensions
        np.random.seed(42)
        n_points = 50
        data = np.random.randn(n_points, dimension)
        
        # Create dimension labels
        dim_labels = [f'x{i+1}' for i in range(dimension)]
        
        # Create parallel coordinates plot
        fig = go.Figure(data=
            go.Parcoords(
                line=dict(color=data[:, 0], colorscale='Viridis'),
                dimensions=[
                    dict(label=dim_labels[i], values=data[:, i])
                    for i in range(dimension)
                ]
            )
        )
        
        fig.update_layout(
            title=f"Conceptual {dimension}D Space Visualization",
            width=800,
            height=500
        )
        
        return {
            "type": "nd",
            "dimension": dimension,
            "data": fig.to_dict(),
            "config": {"responsive": True},
            "explanation": f"Visualizing {dimension}D space using parallel coordinates. Each line represents a vector in ℝ^{dimension}."
        }
    
    async def validate(self, output: Any) -> bool:
        """Validate visualization output"""
        return isinstance(output, dict) and "data" in output