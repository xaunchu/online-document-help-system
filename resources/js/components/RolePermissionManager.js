import { Helpers } from "../kinghelpers";

function RolePermissionManager() {
  const o = {
    options: {
      _initted: false,
      currentRole: localStorage.getItem("userRole") || "student",
    },
    
    init(args = {}) {
      this.options = {
        ...this.options,
        ...args,
      };
      this.options._initted = true;
      return this;
    },
    
    // 获取当前用户角色
    getCurrentRole() {
      return this.options.currentRole;
    },
    
    // 检查用户是否有权限访问某个功能
    hasPermission(feature) {
      const role = this.getCurrentRole();
      const permissions = this.getRolePermissions(role);
      return permissions.includes(feature);
    },
    
    // 获取角色权限列表
    getRolePermissions(role) {
      const permissions = {
        student: [
          "view_courses",
          "submit_assignments", 
          "view_grades",
          "view_feedback",
          "download_materials"
        ],
        teacher: [
          "view_courses",
          "create_courses",
          "edit_courses",
          "delete_courses",
          "create_assignments",
          "edit_assignments", 
          "delete_assignments",
          "grade_assignments",
          "view_submissions",
          "manage_students",
          "assign_assistants",
          "view_statistics"
        ],
        assistant: [
          "view_courses",
          "view_assignments",
          "grade_assignments",
          "view_submissions",
          "view_statistics"
        ]
      };
      
      return permissions[role] || [];
    },
    
    // 检查是否可以批改作业
    canGradeAssignments() {
      return this.hasPermission("grade_assignments");
    },
    
    // 检查是否可以创建课程
    canCreateCourses() {
      return this.hasPermission("create_courses");
    },
    
    // 检查是否可以发布作业
    canCreateAssignments() {
      return this.hasPermission("create_assignments");
    },
    
    // 检查是否可以管理学生
    canManageStudents() {
      return this.hasPermission("manage_students");
    },
    
    // 获取角色显示名称
    getRoleDisplayName(role) {
      const roleNames = {
        student: "学生",
        teacher: "教师", 
        assistant: "助教"
      };
      return roleNames[role] || "未知";
    },
    
    // 获取角色描述
    getRoleDescription(role) {
      const descriptions = {
        student: "可以查看课程、提交作业、查看批改反馈",
        teacher: "可以管理课程、发布作业、批改作业、管理学生",
        assistant: "可以协助批改作业、查看课程进度"
      };
      return descriptions[role] || "无描述";
    },
    
    // 根据角色过滤可用的导航项
    filterNavigationItems(navigationItems) {
      const role = this.getCurrentRole();
      const permissions = this.getRolePermissions(role);
      
      return navigationItems.filter(item => {
        if (!item.permission) return true;
        return permissions.includes(item.permission);
      });
    },
    
    // 根据角色显示/隐藏页面元素
    applyRoleBasedVisibility() {
      const role = this.getCurrentRole();
      
      // 隐藏学生不可见的功能
      if (role === "student") {
        const teacherElements = document.querySelectorAll('[data-role="teacher"], [data-role="assistant"]');
        teacherElements.forEach(el => el.style.display = 'none');
      }
      
      // 隐藏助教不可见的功能
      if (role === "assistant") {
        const teacherOnlyElements = document.querySelectorAll('[data-role="teacher"]');
        teacherOnlyElements.forEach(el => el.style.display = 'none');
      }
      
      // 隐藏教师不可见的功能
      if (role === "teacher") {
        const studentElements = document.querySelectorAll('[data-role="student"]');
        studentElements.forEach(el => el.style.display = 'none');
      }
    },
    
    // 获取角色对应的默认页面
    getDefaultPageForRole(role) {
      const defaultPages = {
        student: "layoutStudentCourses",
        teacher: "layoutTeacherCourses", 
        assistant: "layoutAssistantCourses"
      };
      return defaultPages[role] || "layoutDashboard";
    },
    
    // 检查是否可以修改最终成绩（助教权限控制）
    canModifyFinalScore() {
      const role = this.getCurrentRole();
      if (role === "teacher") return true;
      if (role === "assistant") {
        // 助教是否可以修改最终成绩由教师设置
        return localStorage.getItem("assistantCanModifyScore") === "true";
      }
      return false;
    },
    
    // 设置助教权限
    setAssistantPermissions(canModifyScore = false) {
      localStorage.setItem("assistantCanModifyScore", canModifyScore.toString());
    },
    
    // 获取角色对应的图标
    getRoleIcon(role) {
      const icons = {
        student: "mdi mdi-school",
        teacher: "mdi mdi-teach",
        assistant: "mdi mdi-account-tie"
      };
      return icons[role] || "mdi mdi-account";
    },
    
    // 获取角色对应的颜色
    getRoleColor(role) {
      const colors = {
        student: "#4caf50",
        teacher: "#2196f3", 
        assistant: "#ff9800"
      };
      return colors[role] || "#9e9e9e";
    }
  };
  return o;
}

export { RolePermissionManager };
