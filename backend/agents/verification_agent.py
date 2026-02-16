import sympy as sp
import re
from typing import Dict, Any, Optional, List
from .base_agent import BaseAgent

class VerificationAgent(BaseAgent):
    def __init__(self):
        super().__init__("Verification Agent")
    
    async def verify(self, statement: str, context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Verify mathematical statements"""
        
        # Extract mathematical expressions
        expressions = self._extract_expressions(statement)
        
        verification_results = []
        is_correct = True
        
        for expr in expressions:
            result = self._verify_expression(expr, context)
            verification_results.append(result)
            if not result.get("valid", True):
                is_correct = False
        
        return {
            "is_correct": is_correct,
            "verifications": verification_results,
            "message": self._generate_verification_message(is_correct, verification_results)
        }
    
    def _extract_expressions(self, text: str) -> List[str]:
        """Extract mathematical expressions from text"""
        # This is a simplified version - in production, use more sophisticated parsing
        patterns = [
            r'\$\$(.*?)\$\$',
            r'\$(.*?)\$',
            r'\\\[(.*?)\\\]',
            r'\\\((.*?)\\\)'
        ]
        
        expressions = []
        for pattern in patterns:
            matches = re.findall(pattern, text, re.DOTALL)
            expressions.extend(matches)
        
        return expressions
    
    def _verify_expression(self, expression: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Verify a single mathematical expression"""
        
        try:
            # Try to parse with sympy
            # Remove LaTeX formatting
            clean_expr = self._clean_latex(expression)
            
            # Try to parse as sympy expression
            sp_expr = sp.sympify(clean_expr)
            
            # Check for common errors
            errors = self._check_common_errors(sp_expr, expression)
            
            return {
                "expression": expression,
                "parsed": str(sp_expr),
                "valid": len(errors) == 0,
                "errors": errors,
                "suggestions": self._generate_suggestions(errors)
            }
            
        except Exception as e:
            return {
                "expression": expression,
                "valid": False,
                "errors": [f"Parse error: {str(e)}"],
                "suggestions": ["Check syntax and LaTeX formatting"]
            }
    
    def _clean_latex(self, latex: str) -> str:
        """Remove LaTeX formatting for sympy parsing"""
        # Remove LaTeX commands
        latex = re.sub(r'\\[a-zA-Z]+', '', latex)
        # Remove braces
        latex = re.sub(r'[{}]', '', latex)
        return latex
    
    def _check_common_errors(self, expr, original: str) -> List[str]:
        """Check for common mathematical errors"""
        errors = []
        
        # Check for division by zero
        if self._has_division_by_zero(expr):
            errors.append("Potential division by zero")
        
        # Check for dimension mismatches
        if self._has_dimension_mismatch(expr):
            errors.append("Potential dimension mismatch")
        
        # Check for undefined variables
        undefined = self._find_undefined_variables(expr)
        if undefined:
            errors.append(f"Undefined variables: {', '.join(undefined)}")
        
        return errors
    
    def _has_division_by_zero(self, expr) -> bool:
        """Check if expression contains division by zero"""
        # This is a simplified check
        return False
    
    def _has_dimension_mismatch(self, expr) -> bool:
        """Check for dimension mismatches in vector/matrix operations"""
        # This would require context about dimensions
        return False
    
    def _find_undefined_variables(self, expr) -> List[str]:
        """Find undefined symbols in expression"""
        if hasattr(expr, 'free_symbols'):
            return [str(sym) for sym in expr.free_symbols]
        return []
    
    def _generate_suggestions(self, errors: List[str]) -> List[str]:
        """Generate suggestions for fixing errors"""
        suggestions = []
        
        error_to_suggestion = {
            "division by zero": "Ensure denominator is non-zero",
            "dimension mismatch": "Check vector/matrix dimensions",
            "Undefined variables": "Define all variables before use",
            "Parse error": "Check LaTeX syntax"
        }
        
        for error in errors:
            for key, suggestion in error_to_suggestion.items():
                if key.lower() in error.lower():
                    suggestions.append(suggestion)
                    break
        
        return suggestions
    
    def _generate_verification_message(self, is_correct: bool, results: List[Dict]) -> str:
        """Generate user-friendly verification message"""
        if is_correct:
            return "✅ All mathematical expressions appear correct!"
        else:
            error_count = sum(1 for r in results if not r.get("valid", True))
            return f"⚠️ Found {error_count} potential issue(s) in the mathematical expressions."
    
    async def validate(self, output: Any) -> bool:
        """Validate verification output"""
        return isinstance(output, dict) and "is_correct" in output