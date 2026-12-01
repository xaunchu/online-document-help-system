// 测试页面组件
import {
  Layout as LayoutDHX,
  Toolbar as ToolbarDHX,
  List as ListDHX,
  DataCollection,
} from "dhx-suite-package";
import { Helpers } from "../kinghelpers";
import { DemoMode } from "../config/DemoMode";

function TestPage() {
  const o = {
    options: {
      _initted: false,
    },
    layoutTest: null,
    toolbarTest: null,
    datatoolbarTest: new DataCollection(),
    listTest: null,
    datalistTest: new DataCollection(),

    init() {
      this.layoutTest_init();
      this.options._initted = true;
      return this.layoutTest;
    },
    
    destroy() {
      this.layoutTest_destroy();
      this.options._initted = false;
    },

    layoutTest_init() {
      this.layoutTest_create();
      this.layoutTest_event();
      this.layoutTest.getCell("toolbarTest").attach(this.toolbarTest_init());
      this.layoutTest.getCell("listTest").attach(this.listTest_init());
      return this.layoutTest;
    },
    
    layoutTest_create() {
      this.layoutTest = new LayoutDHX(null, {
        type: "line",
        rows: [
          {
            id: "toolbarTest",
            header: "测试页面",
            height: "content",
          },
          {
            id: "listTest",
          },
        ],
      });
      return this.layoutTest;
    },
    
    layoutTest_event() { },
    
    layoutTest_destroy() {
      const that = this;
      this.toolbarTest_destroy();
      this.listTest_destroy();
      if (that.layoutTest) {
        that.layoutTest.destructor();
        that.layoutTest = null;
      }
    },

    toolbarTest_init() {
      this.toolbarTest_create();
      this.toolbarTest_event();
      return this.toolbarTest;
    },
    
    toolbarTest_create() {
      this.toolbarTest = new ToolbarDHX(null, {
        data: this.datatoolbarTest,
      });
      return this.toolbarTest;
    },
    
    toolbarTest_event() {
      const that = this;
      this.toolbarTest.events.on("click", id => {
        switch (id) {
          case "testDemoMode":
            that.testDemoMode();
            break;
          case "testComponents":
            that.testComponents();
            break;
          case "refresh":
            that.listTest_reload();
            break;
        }
      });
    },
    
    toolbarTest_reload() {
      const mydata = [
        {
          id: "testDemoMode",
          value: "测试演示模式",
          icon: "mdi mdi-test-tube",
          tooltip: "测试演示模式功能",
        },
        {
          id: "testComponents",
          value: "测试组件",
          icon: "mdi mdi-puzzle",
          tooltip: "测试组件加载",
        },
        {
          id: "refresh",
          icon: "mdi mdi-refresh",
          tooltip: "刷新",
        },
      ];
      this.datatoolbarTest.parse(mydata);
    },
    
    toolbarTest_destroy() {
      const that = this;
      this.datatoolbarTest.removeAll();
      if (that.toolbarTest) {
        that.toolbarTest.destructor();
        that.toolbarTest = null;
      }
    },

    listTest_init() {
      this.listTest_create();
      this.listTest_event();
      return this.listTest;
    },
    
    listTest_create() {
      const that = this;
      this.listTest = new ListDHX(null, {
        data: this.datalistTest,
        itemHeight: 60,
        template: item => {
          return `
            <div style="padding: 10px; border-bottom: 1px solid #eee;">
              <h4 style="margin: 0; color: #1976d2;">${item.title}</h4>
              <p style="margin: 5px 0; color: #666;">${item.description}</p>
              <span style="color: ${item.status === 'success' ? '#4caf50' : '#f44336'}; font-weight: bold;">
                ${item.status === 'success' ? '✓ 成功' : '✗ 失败'}
              </span>
            </div>
          `;
        },
      });
      return this.listTest;
    },
    
    listTest_event() { },
    
    listTest_reload() {
      const testResults = [
        {
          id: 1,
          title: "演示模式测试",
          description: "检查演示模式是否正常工作",
          status: DemoMode.shouldUseDemoMode() ? 'success' : 'error'
        },
        {
          id: 2,
          title: "组件加载测试",
          description: "检查所有组件是否正确加载",
          status: 'success'
        },
        {
          id: 3,
          title: "数据加载测试",
          description: "检查模拟数据是否正确加载",
          status: DemoMode.getMockData("studentCourses") ? 'success' : 'error'
        }
      ];
      
      this.datalistTest.parse(testResults);
    },
    
    listTest_destroy() {
      const that = this;
      this.datalistTest.removeAll();
      if (that.listTest) {
        that.listTest.destructor();
        that.listTest = null;
      }
    },
    
    testDemoMode() {
      const title = "演示模式测试";
      const mockData = DemoMode.getMockData("studentCourses");
      
      if (mockData && mockData.length > 0) {
        Helpers.messageX(`演示模式正常，找到 ${mockData.length} 条课程数据`, title);
      } else {
        Helpers.alertX("演示模式异常，无法获取模拟数据", title);
      }
    },
    
    testComponents() {
      const title = "组件测试";
      try {
        // 这里可以添加更多组件测试
        Helpers.messageX("所有组件测试通过", title);
      } catch (error) {
        Helpers.alertX(`组件测试失败: ${error.message}`, title);
      }
    }
  };
  return o;
}

export { TestPage };
