// 测试组件是否正常加载
import { LayoutStudentCourses } from "../Student/LayoutStudentCourses";
import { LayoutTeacherCourses } from "../Teacher/LayoutTeacherCourses";
import { LayoutAssistantCourses } from "../Assistant/LayoutAssistantCourses";
import { DemoMode } from "../config/DemoMode";

function TestComponents() {
  const o = {
    options: {
      _initted: false,
    },
    
    init() {
      console.log("开始测试组件加载...");
      
      try {
        // 测试学生组件
        console.log("测试学生组件...");
        const studentComponent = LayoutStudentCourses();
        console.log("学生组件创建成功:", studentComponent);
        
        // 测试教师组件
        console.log("测试教师组件...");
        const teacherComponent = LayoutTeacherCourses();
        console.log("教师组件创建成功:", teacherComponent);
        
        // 测试助教组件
        console.log("测试助教组件...");
        const assistantComponent = LayoutAssistantCourses();
        console.log("助教组件创建成功:", assistantComponent);
        
        // 测试演示模式
        console.log("测试演示模式...");
        console.log("演示模式状态:", DemoMode.shouldUseDemoMode());
        console.log("学生课程数据:", DemoMode.getMockData("studentCourses"));
        
        console.log("所有组件测试完成！");
        return true;
      } catch (error) {
        console.error("组件测试失败:", error);
        return false;
      }
    }
  };
  return o;
}

export { TestComponents };
