from rest_framework import permissions

class IsStaffUser(permissions.BasePermission):
    """
    Allows access only to users who are marked as staff (is_staff=True).
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)


