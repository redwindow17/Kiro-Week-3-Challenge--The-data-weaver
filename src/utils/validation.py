"""Validation utilities."""

from datetime import date

from src.models.validation import ValidationResult


def validate_date_range(start_date: date, end_date: date) -> ValidationResult:
    """
    Validate that start_date is not after end_date.
    
    Args:
        start_date: The start date of the range
        end_date: The end date of the range
        
    Returns:
        ValidationResult with is_valid=True if valid, 
        or is_valid=False with error_message if invalid
    """
    if start_date > end_date:
        return ValidationResult(
            is_valid=False,
            error_message="Start date must be before or equal to end date"
        )
    return ValidationResult(is_valid=True)
