// 权限管理器
class PermissionManager {
  constructor() {
    this.userPermissions = null;
    this.loaded = false;
  }
  
  // 从后端加载用户权限
  async loadPermissions() {
    const response = await fetch('/profile/action');
    const data = await response.json();
    
    console.log('🔍 PermissionManager - loadPermissions API 原始响应:', data);
    
    if (data.type === 'success') {
      this.userPermissions = data.data.permissions;
      this.loaded = true;
      
      console.log('🔍 PermissionManager - 保存到缓存的数据:', this.userPermissions);
      
      // 缓存到localStorage供快速访问
      localStorage.setItem('userPermissions', JSON.stringify(this.userPermissions));
      
      return this.userPermissions;
    }
    return null;
  }
  
  // 获取缓存的权限(同步)
  getCachedPermissions() {
    if (!this.userPermissions) {
      const cached = localStorage.getItem('userPermissions');
      if (cached) {
        this.userPermissions = JSON.parse(cached);
      }
    }
    
    // 🐛 调试：查看缓存的权限数据结构
    console.log('🔍 PermissionManager - getCachedPermissions():', this.userPermissions);
    
    return this.userPermissions;
  }
  
  // 检查用户是否有特定角色
  hasRole(roleName) {
    const permissions = this.getCachedPermissions();
    if (!permissions || !permissions.groups) return false;
    
    return permissions.groups.some(group => group.role === roleName);
  }
  
  // 检查用户是否在某个群体中
  isInGroup(groupId) {
    const permissions = this.getCachedPermissions();
    if (!permissions || !permissions.groups) return false;
    
    return permissions.groups.some(group => group.groupId === groupId);
  }
  
  // 获取用户所有角色
  getAllRoles() {
    const permissions = this.getCachedPermissions();
    if (!permissions || !permissions.groups) return [];
    
    return permissions.groups.map(g => g.role);
  }
  
  // 检查是否是分类管理员
  isCategoryAdmin(categoryId) {
    const permissions = this.getCachedPermissions();
    if (!permissions || !permissions.managedCategories) return false;
    
    return permissions.managedCategories.some(cat => cat.id === categoryId);
  }
  
  // 获取用户能力集合
  getCapabilities() {
    const roles = this.getAllRoles();
    const permissions = this.getCachedPermissions();
    
    // 🐛 调试：查看角色数组
    console.log('🔍 PermissionManager - getAllRoles():', roles);
    console.log('🔍 PermissionManager - permissions.groups:', permissions?.groups);
    
    const capabilities = {
      // 分类相关
      canCreateOfficialCategory: roles.includes('official'),
      canCreateCategory: roles.includes('category'),
      canCreateAlbum: roles.includes('album'),
      canCreateGuidedCategory: roles.includes('guider'),
      
      // 文章相关
      canCreateArticle: roles.includes('article'),
      canAuditArticle: roles.includes('audit'),
      
      // 课程管理相关（新增）
      isAcademic: roles.includes('academic'),    // 教务人员
      isTeacher: roles.includes('guider'),       // 教师
      canCreateCourse: roles.includes('academic') || roles.includes('guider'), // 教务或教师可创建课程
      
      // 其他
      canManageKeywords: roles.includes('keyword'),
      canCreateMemo: roles.includes('memo'),
      
      // 统计信息
      isGuidedMember: roles.includes('guided'), // 被约稿学生
      hasAuditingTasks: permissions?.auditingArticlesCount > 0,
      hasAuthoredArticles: permissions?.authoredArticlesCount > 0,
    };
    
    console.log('🔍 PermissionManager - capabilities:', capabilities);
    
    return capabilities;
  }
  
  // 获取推荐的页面/组件
  getRecommendedViews() {
    // 如果权限未加载，返回默认视图
    if (!this.loaded && !this.getCachedPermissions()) {
      console.log('🔐 getRecommendedViews: 权限未加载，返回默认视图');
      return ['LayoutDashboard', 'LayoutAboutus'];
    }
    
    const capabilities = this.getCapabilities();
    const views = [];
    
    // 基础页面(所有人都能看)
    views.push('LayoutDashboard');
    
    // 分类管理相关
    if (capabilities.canCreateOfficialCategory || 
        capabilities.canCreateCategory || 
        capabilities.canCreateAlbum) {
      views.push('LayoutCategories');
    }
    
    // 审核相关
    if (capabilities.canAuditArticle || capabilities.hasAuditingTasks) {
      views.push('LayoutAudits');
    }
    
    // 课程相关(约稿系统) - 使用统一的LayoutCourses组件
    if (capabilities.canCreateGuidedCategory || 
        capabilities.isGuidedMember || 
        capabilities.canAuditArticle) {
      views.push('LayoutCourses');
      console.log('🔐 getRecommendedViews: 添加课程视图，权限:', {
        canCreateGuidedCategory: capabilities.canCreateGuidedCategory,
        isGuidedMember: capabilities.isGuidedMember,
        canAuditArticle: capabilities.canAuditArticle
      });
    }
    
    // 我的文章
    if (capabilities.canCreateArticle || capabilities.hasAuthoredArticles) {
      views.push('LayoutMy');
    }
    
    // 文集
    if (capabilities.canCreateAlbum) {
      views.push('LayoutAlbums');
    }
    
    // 关于页
    views.push('LayoutAboutus');
    
    console.log('🔐 getRecommendedViews: 返回视图列表:', views);
    return views;
  }
  
  // 获取工具栏按钮权限
  getToolbarPermissions(toolbarType, contextData = {}) {
    const capabilities = this.getCapabilities();
    const permissions = this.getCachedPermissions();
    
    switch (toolbarType) {
      case 'categories':
        const buttons = ['refresh'];
        
        if (capabilities.canCreateOfficialCategory || 
            capabilities.canCreateCategory || 
            capabilities.canCreateAlbum) {
          buttons.push('addCategory');
        }
        
        // 如果是某个分类的管理员,可以编辑和删除
        if (contextData.categoryId && this.isCategoryAdmin(contextData.categoryId)) {
          buttons.push('editCategory', 'deleteCategory');
        }
        
        return buttons;
        
      case 'articles':
        const artButtons = ['refresh'];
        
        if (capabilities.canCreateArticle) {
          artButtons.push('createArticle');
        }
        
        if (capabilities.canAuditArticle) {
          artButtons.push('auditArticles');
        }
        
        return artButtons;
        
      case 'courses':
        // 根据约稿系统的权限
        const courseButtons = ['refresh'];
        
        if (capabilities.canCreateGuidedCategory) {
          courseButtons.push('createCourse', 'editCourse', 'deleteCourse');
        }
        
        return courseButtons;
        
      default:
        return ['refresh'];
    }
  }
}

// 创建单例
const permissionManager = new PermissionManager();

export { permissionManager, PermissionManager };