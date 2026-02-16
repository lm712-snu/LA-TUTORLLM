import re
from typing import List, Dict, Any, Optional

class LaTeXParser:
    """Utility class for parsing LaTeX mathematical expressions"""
    
    @staticmethod
    def extract_matrices(text: str) -> List[Dict[str, Any]]:
        """Extract matrix expressions from text"""
        matrix_patterns = [
            r'\\begin{pmatrix}(.*?)\\end{pmatrix}',
            r'\\begin{bmatrix}(.*?)\\end{bmatrix}',
            r'\\begin{vmatrix}(.*?)\\end{vmatrix}'
        ]
        
        matrices = []
        for pattern in matrix_patterns:
            matches = re.findall(pattern, text, re.DOTALL)
            for match in matches:
                matrices.append({
                    "type": "matrix",
                    "content": match,
                    "rows": LaTeXParser._count_matrix_rows(match)
                })
        
        return matrices
    
    @staticmethod
    def extract_vectors(text: str) -> List[Dict[str, Any]]:
        """Extract vector expressions from text"""
        vector_patterns = [
            r'\\vec\{([^}]+)\}',
            r'\\mathbf\{([^}]+)\}',
            r'\\begin{pmatrix}(.*?)\\end{pmatrix}'
        ]
        
        vectors = []
        for pattern in vector_patterns:
            matches = re.findall(pattern, text, re.DOTALL)
            for match in matches:
                vectors.append({
                    "type": "vector",
                    "content": match,
                    "dimension": LaTeXParser._infer_vector_dimension(match)
                })
        
        return vectors
    
    @staticmethod
    def extract_equations(text: str) -> List[Dict[str, Any]]:
        """Extract equations from text"""
        equation_patterns = [
            r'\\begin{equation}(.*?)\\end{equation}',
            r'\\\[(.*?)\\\]',
            r'\$\$(.*?)\$\$'
        ]
        
        equations = []
        for pattern in equation_patterns:
            matches = re.findall(pattern, text, re.DOTALL)
            for match in matches:
                equations.append({
                    "type": "equation",
                    "content": match,
                    "has_equal_sign": '=' in match
                })
        
        return equations
    
    @staticmethod
    def _count_matrix_rows(matrix_content: str) -> int:
        """Count number of rows in a matrix"""
        rows = matrix_content.strip().split('\\\\')
        return len(rows)
    
    @staticmethod
    def _infer_vector_dimension(vector_content: str) -> int:
        """Infer vector dimension from content"""
        components = vector_content.replace('\\\\', ',').split(',')
        return len(components)
    
    @staticmethod
    def convert_to_sympy(latex: str) -> Optional[str]:
        """Convert LaTeX to sympy-compatible expression"""
        # Remove LaTeX commands
        expr = re.sub(r'\\[a-zA-Z]+', '', latex)
        # Remove braces
        expr = re.sub(r'[{}]', '', expr)
        return expr.strip()