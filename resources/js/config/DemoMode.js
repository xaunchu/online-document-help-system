// 演示模式配置
// 当后端API未实现时，可以使用演示模式来展示前端功能

const DemoMode = {
  // 是否启用演示模式
  enabled: true,
  
  // 演示数据配置
  mockData: {
    // 学生课程数据
    studentCourses: [
      {
        id: 1,
        courseName: "数据结构与算法",
        teacherName: "张教授",
        startDate: "2024-01-15",
        endDate: "2024-06-15",
        status: "active",
        assignmentCount: 8,
        completedAssignments: 5
      },
      {
        id: 2,
        courseName: "软件工程",
        teacherName: "李教授",
        startDate: "2024-02-01",
        endDate: "2024-07-01",
        status: "active",
        assignmentCount: 6,
        completedAssignments: 3
      },
      {
        id: 3,
        courseName: "数据库原理",
        teacherName: "王教授",
        startDate: "2023-09-01",
        endDate: "2024-01-15",
        status: "ended",
        assignmentCount: 10,
        completedAssignments: 10
      }
    ],
    
    // 教师课程数据
    teacherCourses: [
      {
        id: 1,
        courseName: "数据结构与算法",
        teacherName: "张教授",
        startDate: "2024-01-15",
        endDate: "2024-06-15",
        status: "active",
        studentCount: 45,
        assignmentCount: 8,
        gradedAssignments: 5,
        pendingAssignments: 3
      },
      {
        id: 2,
        courseName: "软件工程",
        teacherName: "李教授",
        startDate: "2024-02-01",
        endDate: "2024-07-01",
        status: "active",
        studentCount: 38,
        assignmentCount: 6,
        gradedAssignments: 4,
        pendingAssignments: 2
      },
      {
        id: 3,
        courseName: "数据库原理",
        teacherName: "王教授",
        startDate: "2023-09-01",
        endDate: "2024-01-15",
        status: "ended",
        studentCount: 42,
        assignmentCount: 10,
        gradedAssignments: 10,
        pendingAssignments: 0
      }
    ],
    
    // 助教课程数据
    assistantCourses: [
      {
        id: 1,
        courseName: "数据结构与算法",
        teacherName: "张教授",
        startDate: "2024-01-15",
        endDate: "2024-06-15",
        status: "active",
        assignmentCount: 8,
        gradedAssignments: 5,
        pendingAssignments: 3
      },
      {
        id: 2,
        courseName: "软件工程",
        teacherName: "李教授",
        startDate: "2024-02-01",
        endDate: "2024-07-01",
        status: "active",
        assignmentCount: 6,
        gradedAssignments: 4,
        pendingAssignments: 2
      },
      {
        id: 3,
        courseName: "数据库原理",
        teacherName: "王教授",
        startDate: "2023-09-01",
        endDate: "2024-01-15",
        status: "ended",
        assignmentCount: 10,
        gradedAssignments: 10,
        pendingAssignments: 0
      }
    ],
    
    // 课程详情数据
    courseDetails: {
      1: {
        course: {
          courseName: "数据结构与算法",
          description: "本课程主要介绍数据结构的基本概念、算法设计与分析方法。"
        },
        assignments: [
          {
            id: 1,
            title: "线性表操作实验",
            description: "实现线性表的基本操作：插入、删除、查找",
            deadline: "2024-03-15 23:59:59",
            status: "not_submitted",
            score: null
          },
          {
            id: 2,
            title: "栈和队列应用",
            description: "使用栈和队列解决实际问题",
            deadline: "2024-03-22 23:59:59",
            status: "submitted",
            score: 85
          },
          {
            id: 3,
            title: "树结构遍历",
            description: "实现二叉树的前序、中序、后序遍历",
            deadline: "2024-03-29 23:59:59",
            status: "graded",
            score: 92
          }
        ]
      },
      2: {
        course: {
          courseName: "软件工程",
          description: "本课程介绍软件工程的基本原理、方法和实践。"
        },
        assignments: [
          {
            id: 4,
            title: "需求分析文档",
            description: "编写软件项目的需求分析文档",
            deadline: "2024-03-20 23:59:59",
            status: "submitted",
            score: 88
          },
          {
            id: 5,
            title: "系统设计",
            description: "设计软件系统的整体架构",
            deadline: "2024-03-27 23:59:59",
            status: "not_submitted",
            score: null
          }
        ]
      }
    },
    
    // 助教列表数据
    assistants: [
      { id: 1, name: "助教小王" },
      { id: 2, name: "助教小李" },
      { id: 3, name: "助教小张" }
    ]
  },
  
  // 检查是否应该使用演示模式
  shouldUseDemoMode() {
    // 强制关闭演示模式，总是从后端加载数据
    // return false;
    return this.enabled && localStorage.getItem("demoMode") !== "false";
  },
  
  // 启用演示模式
  enable() {
    this.enabled = true;
    localStorage.setItem("demoMode", "true");
  },
  
  // 禁用演示模式
  disable() {
    this.enabled = false;
    localStorage.setItem("demoMode", "false");
  },
  
  // 获取演示数据
  getMockData(type, id = null) {
    if (!this.shouldUseDemoMode()) {
      return null;
    }
    
    switch (type) {
      case "studentCourses":
        return this.mockData.studentCourses;
      case "teacherCourses":
        return this.mockData.teacherCourses;
      case "assistantCourses":
        return this.mockData.assistantCourses;
      case "courseDetail":
        return this.mockData.courseDetails[id] || this.mockData.courseDetails[1];
      case "assistants":
        return this.mockData.assistants;
      default:
        return null;
    }
  },
  
  // 显示演示模式提示
  showDemoModeMessage(title) {
    return `已加载${title}（演示数据）`;
  }
};

export { DemoMode };
