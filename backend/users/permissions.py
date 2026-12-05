from rest_framework import permissions

class IsStaffUser(permissions.BasePermission):
    """
    Allows access only to users who are marked as staff (is_staff=True).
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)
'''from rest_framework.permissions import BasePermission

class IsStaffUser(BasePermission):
    """Only allows access to staff (admin) users"""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
'''
