from abc import ABC, abstractmethod
from typing import Any, Dict, Optional

class BaseAgent(ABC):
    """Base class for all agents in the system"""
    
    def __init__(self, name: str):
        self.name = name
    
    @abstractmethod
    async def process(self, input_data: Any, **kwargs) -> Any:
        """Process input data and return result"""
        pass
    
    @abstractmethod
    async def validate(self, output: Any) -> bool:
        """Validate the agent's output"""
        pass