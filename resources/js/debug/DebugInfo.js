// 调试信息组件
function DebugInfo() {
  const o = {
    options: {
      _initted: false,
    },
    
    init() {
      console.log("=== 调试信息开始 ===");
      
      // 检查页面元素
      console.log("检查导航栏元素...");
      const navbar = document.querySelector('[data-cell="tabbarNavs"]');
      console.log("导航栏元素:", navbar);
      
      // 检查标签页
      console.log("检查标签页...");
      const tabs = document.querySelectorAll('.dhx_tabbar__tab');
      console.log("标签页数量:", tabs.length);
      tabs.forEach((tab, index) => {
        console.log(`标签页 ${index}:`, tab.textContent, tab);
      });
      
      // 检查组件是否已加载
      console.log("检查Vue组件...");
      const vueApp = document.querySelector('#app');
      console.log("Vue应用:", vueApp);
      
      // 检查控制台错误
      console.log("检查是否有JavaScript错误...");
      const originalError = console.error;
      console.error = function(...args) {
        console.log("捕获到错误:", args);
        originalError.apply(console, args);
      };
      
      // 检查localStorage
      console.log("检查localStorage...");
      console.log("用户角色:", localStorage.getItem("userRole"));
      console.log("演示模式:", localStorage.getItem("demoMode"));
      
      // 检查DHX组件
      console.log("检查DHX组件...");
      if (window.dhx) {
        console.log("DHX已加载");
      } else {
        console.log("DHX未加载");
      }
      
      console.log("=== 调试信息结束 ===");
      
      // 显示调试信息到页面
      this.showDebugInfo();
    },
    
    showDebugInfo() {
      const debugDiv = document.createElement("div");
      debugDiv.id = "debug-info";
      debugDiv.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #f0f0f0;
        border: 1px solid #ccc;
        padding: 10px;
        z-index: 9999;
        font-size: 12px;
        max-width: 300px;
        max-height: 200px;
        overflow-y: auto;
      `;
      
      debugDiv.innerHTML = `
        <h4>调试信息</h4>
        <p><strong>用户角色:</strong> ${localStorage.getItem("userRole") || "未设置"}</p>
        <p><strong>演示模式:</strong> ${localStorage.getItem("demoMode") || "未设置"}</p>
        <p><strong>标签页数量:</strong> ${document.querySelectorAll('.dhx_tabbar__tab').length}</p>
        <p><strong>导航栏:</strong> ${document.querySelector('[data-cell="tabbarNavs"]') ? "已找到" : "未找到"}</p>
        <button onclick="document.getElementById('debug-info').remove()">关闭</button>
      `;
      
      document.body.appendChild(debugDiv);
    }
  };
  return o;
}

export { DebugInfo };
