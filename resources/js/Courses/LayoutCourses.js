import {
  ajax as AjaxDHX,
  awaitRedraw as AwaitRedrawDHX,
  DataCollection,
  TreeCollection,
  Layout as LayoutDHX,
  List as ListDHX,
  Toolbar as ToolbarDHX,
  Window as WindowDHX,
  Form as FormDHX,
} from "dhx-suite-package";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
import { GStack, Helpers } from "../kinghelpers";
import { permissionManager } from "../utils/PermissionManager";
import Vditor from 'vditor';
import VditorPreview from "vditor/dist/method.min";
import "vditor/dist/index.css";
import $ from "jquery";

function LayoutCourses() {
  const o = {
    options: {
      _initted: false,
      // selectedRole 保留给未来手动切换使用
      selectedRole: null,
    },

    // layout elements
    layoutCourses: null,
    toolbarCourses: null,
    datatoolbarCourses: new TreeCollection(),
    toolbarAssignments: null,
    datatoolbarAssignments: new TreeCollection(),
    listCourses: null,
    datalistCourses: new TreeCollection(),
    listAssignments: null,
    datalistAssignments: new TreeCollection(),
    assignmentDetailView: null,
    currentCourseId: null,
    currentAssignmentId: null,


    frame() { return this.layoutCourses; },
    framename() { return "layoutCourses"; },
    initted() { return this.options._initted; },

    init(args = {}) {
      this.options = { ...this.options, ...args };
      this.layoutCourses_init();
      this.options._initted = true;
      
      // 将实例暴露到 window 对象,供详情页按钮调用
      window.layoutCourses = this;
      window.viewAllSubmissions = (id) => this.openGradingWindow(id); // 统一入口
      
      return this.frame();
    },
    reload() { this.layoutCourses_reload(); },
    destroy() { this.layoutCourses_destroy(); this.options._initted = false; },

    // --- layout lifecycle
    layoutCourses_init() {
      this.layoutCourses_create();
      this.layoutCourses_event();

      this.layoutCourses.getCell("toolbarCourses").attach(this.toolbarCourses_init());
      this.layoutCourses.getCell("listCourses").attach(this.listCourses_init());
      this.layoutCourses.getCell("toolbarAssignments").attach(this.toolbarAssignments_init());
      this.layoutCourses.getCell("listAssignments").attach(this.listAssignments_init());
      this.assignmentDetailView_init();

      return this.layoutCourses;
    },

    layoutCourses_create() {
      this.layoutCourses = new LayoutDHX(null, {
        type: "line",
        cols: [
          { id: "coursesPanel", header: "课程", width: "28%", minWidth: 250 ,collapsable: true, resizable: true, rows: [{ id: "toolbarCourses", height: "content" }, { id: "listCourses" }] },
          { id: "assignmentsPanel", header: "作业", width: "28%", minWidth: 380 ,collapsable: true, resizable: true, rows: [{ id: "toolbarAssignments", height: "content" }, { id: "listAssignments" }] },
          { id: "assignmentDetailPanel", header: "作业详情", resizable: true },
        ],
      });
      return this.layoutCourses;
    },

    layoutCourses_event() {},

    layoutCourses_reload() {
      console.log('🔄 LayoutCourses.reload() 被调用');
      // build toolbar dynamically then reload lists
      this.toolbarCourses_reload();
      this.listCourses_reload();
      this.toolbarAssignments_reload(this.currentCourseId); // 传入当前课程ID(如果有)
      if (this.currentCourseId) this.listAssignments_reload(this.currentCourseId);
    },

    layoutCourses_destroy() {
      const that = this;
      this.toolbarCourses_destroy();
      this.listCourses_destroy();
      this.toolbarAssignments_destroy();
      this.listAssignments_destroy();
      this.assignmentDetailView_destroy();
      AwaitRedrawDHX().then(() => {
        that.layoutCourses && (that.layoutCourses.destructor(), that.layoutCourses = null);
      });
    },

    // --- 富文本编辑器相关方法 ---
    
    /**
     * 初始化 Quill 富文本编辑器
     */
    quillEditor_init(container) {
  const that = this;
  this.quillEditor_destroy();
  // 创建编辑器容器
  const editorHtml = `
    <div id="vditorEditorContainer" style="height:100%;display:flex;flex-direction:column;">
      <div id="vditorEditor" style="flex:1;"></div>
      <!-- 字数统计 -->
      <div style="padding:8px 0;color:#666;font-size:12px;display:flex;gap:15px;border-top:1px solid #e0e0e0;">
        <span>字数: <span id="wordCount">0</span></span>
        <span>字符: <span id="charCount">0</span></span>
      </div>
    </div>
  `;
  
  container.innerHTML = editorHtml;
  
  // 初始化 Vditor
  this.vditorEditor_init();
  
  return this.quillEditor;
},

/**
 * 初始化 Vditor 编辑器
 */
vditorEditor_init() {
  const that = this;
  
  try {
    this.quillEditor = new Vditor('vditorEditor', {
      height: "100%",
      minHeight: 300,
      placeholder: '在这里写下你的作业内容...',
      theme: 'classic',
      icon: 'ant',
      typewriterMode: true,
      toolbar: [
        'emoji','headings','bold','italic','strike','link','|','list',
        'ordered-list','check','|','quote','line','code','inline-code',
        '|','upload','table','|','undo','redo','|','fullscreen',],
      toolbarConfig: {
        pin: true,
      },
      cache: {
        enable: false,
      },
      preview: {
        markdown: {toc: true,mark: true,footnotes: true,autoSpace: true,},
        math: {engine: 'KaTeX',},
        actions: ['mermaid'],
      },
      hint: {
        emoji: {},
        extend: [
          {
            key: '@',
            hint: (key) => {
              console.log('hint', key);
            },
          },
        ],
      },
      upload: {
        accept: 'image/*,.mp3, .wav, .rar, .zip, .pdf, .doc, .docx',
        token: this.getCSRFToken(),
        url: "/student/assignments/upload", // 需要根据你的后端调整
        linkToImgUrl: "/api/upload/fetch",
        extraData: {
          assignmentId: this.currentAssignmentId,
          _token: this.getCSRFToken(),
        },
        fieldName: 'files[]',
        // 添加强制文件处理
        multiple: true,
        // 添加成功回调
        success: (editor, msg) => {
          console.log('✅ Vditor 上传成功:', msg);
          that.handleVditorUploadSuccess(msg);
        },
        // 添加错误回调
        error: (error) => {
          console.error('❌ Vditor 上传错误:', error);
          that.handleVditorUploadError(error);
        },
        // 添加自定义验证
        validate: (files) => {
          console.log('🔍 Vditor 验证文件:', files);
          return true;
        },
        // 添加上传前处理
        format: (formData) => {
          console.log('📦 Vditor FormData:', formData);
          // 确保文件被正确添加
          return formData;
        },
        filename(name) {
          return name.replace(/[^(a-zA-Z0-9\u4e00-\u9fa5\.)]/g, "")
            .replace(/[\?\\/:|<>\*\[\]\(\)\$%\{\}@~]/g, "")
            .replace("/\\s/g", "");
        },
      },
      input: (value) => {
        // 实时更新字数统计
        that.quillEditor_updateWordCount();
        setTimeout(() => {
          that.renderMermaidCharts();
        }, 300);
      },
      after: () => {
        console.log('✅ Vditor 编辑器初始化完成');
        // 初始化 Mermaid
        that.initMermaidSupport();
      }
    });

    this.quillInitialized = true;
   
  } catch (error) {
    console.error('Vditor 编辑器初始化失败:', error);
    
  }
},
/**
 * 初始化 Mermaid 支持
 */
initMermaidSupport() {
  const that = this;
  
  // 检查是否已加载 Mermaid
  if (typeof window.mermaid === 'undefined') {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10.6.1/dist/mermaid.min.js';
    script.onload = () => {
      that.setupMermaidConfig();
      that.renderMermaidCharts();
    };
    document.head.appendChild(script);
  } else {
    this.setupMermaidConfig();
    this.renderMermaidCharts();
  }
},

/**
 * 渲染 Mermaid 图表
 */
setupMermaidConfig() {
  if (typeof window.mermaid === 'undefined') return;
  
  window.mermaid.initialize({ 
    startOnLoad: false, // 设置为 false，我们手动初始化
    theme: 'default',
    securityLevel: 'loose',
    flowchart: {
      useMaxWidth: false
    },
    mindmap: {
      useMaxWidth: false
    },
    sequence: {
      useMaxWidth: false
    }
  });
},
/**
 * 配置 Mermaid
 */
setupMermaidConfig() {
  if (typeof window.mermaid === 'undefined') return;
  
  window.mermaid.initialize({ 
    startOnLoad: false, // 设置为 false，我们手动初始化
    theme: 'default',
    securityLevel: 'loose',
    flowchart: {
      useMaxWidth: false
    },
    mindmap: {
      useMaxWidth: false
    },
    sequence: {
      useMaxWidth: false
    }
  });
},

/**
 * 渲染 Mermaid 图表（增强版）
 */
renderMermaidCharts() {
  const that = this;
  
  if (typeof window.mermaid === 'undefined') {
    console.warn('Mermaid 未加载，无法渲染图表');
    return;
  }

  // 渲染编辑器预览区域
  this.renderMermaidInPreview();
  
  // 渲染详情页面
  this.renderMermaidInDetailView();
},

/**
 * 在编辑器预览区域渲染 Mermaid
 */
renderMermaidInPreview() {
  const previewElement = document.querySelector('.vditor-preview');
  if (!previewElement) return;

  // 查找所有 Mermaid 代码块
  const mermaidElements = previewElement.querySelectorAll('pre code.language-mermaid, pre code.language-mindmap');
  
  mermaidElements.forEach((element) => {
    const container = element.closest('pre');
    if (container && !container.classList.contains('mermaid-rendered')) {
      try {
        const code = element.textContent.trim();
        
        // 创建 Mermaid 容器
        const mermaidContainer = document.createElement('div');
        mermaidContainer.className = 'mermaid';
        mermaidContainer.textContent = code;
        mermaidContainer.style.textAlign = 'center';
        mermaidContainer.style.margin = '20px 0';
        
        // 插入到 DOM
        container.parentNode.insertBefore(mermaidContainer, container);
        container.style.display = 'none';
        container.classList.add('mermaid-rendered');
        
        // 使用 Mermaid 渲染
        window.mermaid.init(undefined, mermaidContainer);
        
      } catch (error) {
        console.error('Mermaid 渲染错误:', error);
        // 显示错误信息
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = 'background: #ffebee; color: #c62828; padding: 10px; border-radius: 4px; margin: 10px 0;';
        errorDiv.textContent = '思维导图渲染失败: ' + error.message;
        container.parentNode.insertBefore(errorDiv, container);
      }
    }
  });
},

/**
 * 在作业详情页面渲染 Mermaid
 */
renderMermaidInDetailView() {
  const detailContent = document.getElementById('assignmentDetailContent');
  if (!detailContent) return;

  // 查找详情页面中的 Mermaid 代码块
  const mermaidBlocks = detailContent.querySelectorAll('pre code');
  
  mermaidBlocks.forEach((element) => {
    const code = element.textContent.trim();
    const container = element.closest('pre');
    
    // 检测是否为 Mermaid 代码
    if (container && !container.classList.contains('mermaid-rendered') && 
        (code.includes('mindmap') || code.includes('graph') || code.includes('flowchart'))) {
      
      try {
        const mermaidContainer = document.createElement('div');
        mermaidContainer.className = 'mermaid';
        mermaidContainer.textContent = code;
        mermaidContainer.style.textAlign = 'center';
        mermaidContainer.style.margin = '20px 0';
        mermaidContainer.style.overflow = 'auto';
        
        container.parentNode.insertBefore(mermaidContainer, container);
        container.style.display = 'none';
        container.classList.add('mermaid-rendered');
        
        window.mermaid.init(undefined, mermaidContainer);
        
      } catch (error) {
        console.error('详情页面 Mermaid 渲染错误:', error);
      }
    }
  });
},

/**
 * 手动触发 Mermaid 渲染（在内容更新后调用）
 */
triggerMermaidRender() {
  setTimeout(() => {
    this.renderMermaidCharts();
  }, 500);
},
/**
 * 获取 CSRF Token
 */
getCSRFToken() {
  return document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
       || document.querySelector('meta[name="csrf-token"]')?.content 
       || '';
},
/**
 * 处理 Vditor 上传成功
 */
handleVditorUploadSuccess(response) {
  console.log('🔄 处理 Vditor 上传响应:', response);
  
  // 确保响应数据格式正确
  if (response && typeof response === 'string') {
    try {
      response = JSON.parse(response);
    } catch (e) {
      console.warn('⚠️ 上传响应不是有效的 JSON:', response);
      return;
    }
  }
  
  if (response && response.data && response.data.length > 0) {
    const imageData = response.data[0];
    console.log('✅ 上传成功，图片URL:', imageData.url);
    
    // 将图片插入到编辑器
    this.insertImageToEditor(imageData.url);
  } else {
    console.warn('⚠️ 上传响应数据为空:', response);
  }
},

/**
 * 将图片插入到编辑器
 */
insertImageToEditor(imageUrl) {
  if (!this.quillEditor) {
    console.error('❌ Vditor 编辑器未初始化');
    return;
  }
  
  console.log('📝 插入图片到编辑器:', imageUrl);
  
  // 构建 Markdown 图片语法
  const markdownImage = `\n![图片](${imageUrl})\n`;
  
  // 获取当前内容
  const currentContent = this.quillEditor.getValue();
  
  // 插入图片到内容末尾
  const newContent = currentContent + markdownImage;
  
  // 更新编辑器内容
  this.quillEditor.setValue(newContent);
  
  console.log('✅ 图片已插入编辑器');
  
  // 自动切换到预览模式以显示图片
  setTimeout(() => {
    if (this.quillEditor.vditor && this.quillEditor.vditor.preview) {
      this.quillEditor.vditor.preview.element.click();
      console.log('🔄 已切换到预览模式');
    }
  }, 100);
},
/**
 * 处理 Vditor 上传错误
 */
handleVditorUploadError(error) {
  console.error('❌ Vditor 上传错误:', error);
  Helpers.alertX('图片上传失败: ' + error, '上传错误');
},
    /**
     * 获取编辑器内容
     */
quillEditor_getContent() {
  if (!this.quillEditor) {
    return '';
  }
  
  // Vditor 获取内容
  return this.quillEditor.getValue() || '';
},

/**
 * 设置编辑器内容
 */
quillEditor_setContent(content) {
  if (this.quillEditor) {
    this.quillEditor.setValue(content || '');
  }
},

/**
 * 清空编辑器
 */
quillEditor_clear() {
  if (this.quillEditor) {
    this.quillEditor.setValue('');
  }
},

/**
 * 销毁编辑器
 */
quillEditor_destroy() {
  if (this.quillEditor) {
    this.quillEditor.destroy();
    this.quillEditor = null;
    this.quillInitialized = false;
  }
},

/**
 * 更新字数统计
 */
quillEditor_updateWordCount() {
  const wordCountElement = document.getElementById('wordCount');
  const charCountElement = document.getElementById('charCount');
  
  if (!wordCountElement || !charCountElement) return;

  let text = '';
  
  if (this.quillEditor) {
    text = this.quillEditor.getValue() || '';
    // 去除 HTML 标签统计纯文本
    text = text.replace(/<[^>]*>/g, '');
  }
  
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  
  wordCountElement.textContent = words;
  charCountElement.textContent = chars;
},

    // --- 提交作业相关方法 ---
    /**
 * 打开提交作业窗口
 */
openSubmitAssignment(assignmentId) {
  if (!assignmentId) {
    Helpers.alertX('请先选择要提交的作业');
    return;
  }
  
  const that = this;
  console.log('📝 打开 Vditor 提交作业窗口，作业ID:', assignmentId);
  
  // 创建窗口
  this.windowSubmitAssignment = new WindowDHX({
    width: 1000,
    height: 800,
    title: '提交作业',
    modal: true,
    closable: true,
    resizable: true
  });
  
  // 创建富文本编辑器容器
  const htmlContent = `
    <div style="padding:20px;height:100%;display:flex;flex-direction:column;gap:16px;">
      <!-- 作业标题 -->
      <div>
        <label style="display:block;margin-bottom:8px;font-weight:600;color:#333;">作业标题</label>
        <input type="text" id="assignmentTitle" 
               style="width:100%;padding:12px;border:1px solid #ddd;border-radius:6px;font-size:14px;" 
               placeholder="请输入作业标题（必填）">
      </div>
      
      <!-- 文件上传 -->
      <div>
        <label style="display:block;margin-bottom:8px;font-weight:600;color:#333;">附件上传</label>
        <div id="fileDropZone" style="border:2px dashed #ddd;border-radius:6px;padding:20px;text-align:center;background:#fafafa;">
          <div style="margin-bottom:12px;">
            <span class="mdi mdi-cloud-upload" style="font-size:32px;color:#666;"></span>
          </div>
          <p style="margin:0 0 12px 0;color:#666;">点击选择文件或拖拽文件到这里</p>
          <button id="btnSelectFiles" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_small">
            选择文件
          </button>
          <input type="file" id="fileUpload" multiple style="display:none;">
          <div id="fileList" style="margin-top:12px;text-align:left;"></div>
        </div>
      </div>
      
      <!-- 富文本编辑器 -->
      <div style="flex:1;display:flex;flex-direction:column;">
        <label style="display:block;margin-bottom:8px;font-weight:600;color:#333;">作业内容</label>
        <div id="quillEditorContainer" style="flex:1;min-height:400px;border:1px solid #ddd;border-radius:4px;"></div>
      </div>
      
      <!-- 操作按钮 -->
      <div style="border-top:1px solid #e0e0e0;padding-top:16px;display:flex;justify-content:flex-end;gap:10px;">
        <button id="btnCancelSubmit" class="dhx_button dhx_button--view_flat dhx_button--color_secondary dhx_button--size_medium">
          取消
        </button>
        <button id="btnSubmitAssignment" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_medium">
          <span class="mdi mdi-send"></span> 提交作业
        </button>
      </div>
    </div>
  `;
  
  this.windowSubmitAssignment.attachHTML(htmlContent);
  this.windowSubmitAssignment.show();
  
  // 初始化 Vditor 编辑器
  setTimeout(() => {
    const editorContainer = document.getElementById('quillEditorContainer');
    if (editorContainer) {
      this.quillEditor_init(editorContainer);
    }
    
    // 绑定文件上传事件
    this.quillEditor_bindFileUpload();
    
    // 绑定提交作业相关事件
    this.quillEditor_bindSubmitEvents(assignmentId);
  }, 100);
},

    /**
     * 绑定文件上传事件
     */
    quillEditor_bindFileUpload() {
      const that = this;
      const fileInput = document.getElementById('fileUpload');
      const btnSelectFiles = document.getElementById('btnSelectFiles');
      const fileList = document.getElementById('fileList');
      const dropZone = document.getElementById('fileDropZone');
      
      if (!fileInput || !btnSelectFiles || !fileList || !dropZone) return;
      
      // 选择文件按钮
      btnSelectFiles.addEventListener('click', () => {
        fileInput.click();
      });
      
      // 文件选择变化
      fileInput.addEventListener('change', (e) => {
        that.quillEditor_handleFileSelection(e.target.files, fileList);
      });
      
      // 拖拽上传
      dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#3498db';
        dropZone.style.background = '#f0f8ff';
      });
      
      dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#ddd';
        dropZone.style.background = '#fafafa';
      });
      
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#ddd';
        dropZone.style.background = '#fafafa';
        
        const files = e.dataTransfer.files;
        that.quillEditor_handleFileSelection(files, fileList);
      });
    },

    /**
     * 处理文件选择
     */
    quillEditor_handleFileSelection(files, fileList) {
      if (!files.length) return;
      
      fileList.innerHTML = '';
      
      Array.from(files).forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:white;border:1px solid #e0e0e0;border-radius:4px;margin-bottom:6px;';
        
        fileItem.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="mdi mdi-file-outline" style="color:#666;"></span>
            <span style="font-size:13px;">${file.name}</span>
            <span style="color:#999;font-size:12px;">(${this.quillEditor_formatFileSize(file.size)})</span>
          </div>
          <button type="button" class="remove-file" data-index="${index}" style="background:none;border:none;color:#ff4757;cursor:pointer;padding:4px;">
            <span class="mdi mdi-close"></span>
          </button>
        `;
        
        fileList.appendChild(fileItem);
      });
      
      // 绑定删除按钮事件
      fileList.querySelectorAll('.remove-file').forEach(btn => {
        btn.addEventListener('click', function() {
          this.closest('div').remove();
        });
      });
    },

    /**
     * 格式化文件大小
     */
    quillEditor_formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * 绑定提交作业相关事件
     */
    quillEditor_bindSubmitEvents(assignmentId) {
      const that = this;
      
      // 取消按钮
      const btnCancel = document.getElementById('btnCancelSubmit');
      if (btnCancel) {
        btnCancel.onclick = () => {
          that.windowSubmitAssignment.hide();
          that.quillEditor_destroy();
        };
      }
      
      // 提交按钮
      const btnSubmit = document.getElementById('btnSubmitAssignment');
      if (btnSubmit) {
        btnSubmit.onclick = () => {
          that.handleSubmitAssignment(assignmentId);
        };
      }
    },

    /**
 * 处理作业提交
 */
handleSubmitAssignment(assignmentId) {
  const that = this;
  
  const title = document.getElementById('assignmentTitle')?.value.trim();
  const content = this.quillEditor_getContent();
  
  // 验证表单
  if (!title) {
    Helpers.alertX('请填写作业标题', '表单验证');
    return;
  }

  if (!content || content.trim() === '') {
    Helpers.alertX('请填写作业内容', '表单验证');
    return;
  }
  
  console.log('📤 开始提交作业 (Vditor)...');
  
  // 获取 CSRF Token
  const csrfToken = this.getCSRFToken();
  
  // 构建请求数据
  const requestData = {
    title: title,
    content: content,
    _token: csrfToken
  };
  
  console.log('📤 发送到后端的数据:', { ...requestData, content: content.substring(0, 100) + '...' });
  
  // 禁用提交按钮
  const btnSubmit = document.getElementById('btnSubmitAssignment');
  if (btnSubmit) {
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 提交中...';
  }
  
  // 调用后端API
  AjaxDHX.post(`/student/assignments/${assignmentId}/submit`, requestData)
    .then(res => {
      console.log('✅ 提交API响应:', res);
      
      if (res.type === 'success') {
        Helpers.messageX(res.msg || '作业提交成功!', '提交作业');
        that.windowSubmitAssignment.hide();
        
        // 刷新作业列表和详情视图
        if (that.currentCourseId) {
          that.listAssignments_reload(that.currentCourseId);
          // 重新加载当前作业详情
          if (that.currentAssignmentId) {
            setTimeout(() => {
              that.assignmentDetailView_load(that.currentAssignmentId);
            }, 500);
          }
        }
        
        // 清理编辑器
        that.quillEditor_destroy();
      } else {
        Helpers.alertX(res.msg || '提交失败', '提交作业');
        // 恢复提交按钮
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '<span class="mdi mdi-send"></span> 提交作业';
        }
      }
    })
    .catch(err => {
      console.error('❌ 提交作业错误:', err);
      Helpers.alertX('提交失败: ' + err, '提交作业');
      // 恢复提交按钮
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<span class="mdi mdi-send"></span> 提交作业';
      }
    });
},


    // --- toolbar courses (dynamic)
    toolbarCourses_init() { this.toolbarCourses_create(); this.toolbarCourses_event(); return this.toolbarCourses; },
    toolbarCourses_create() { this.toolbarCourses = new ToolbarDHX(null, { data: this.datatoolbarCourses }); return this.toolbarCourses; },
    toolbarCourses_event() {
      const that = this;
      this.toolbarCourses.events.on("click", id => {
        switch (id) {
          case "refresh": that.listCourses_reload(); break;
          case "addCourse": that.openAddCourse(); break;
          /*
          case "viewAssignments": that.openCourseDetail(); break;
          case "submitAssignment": that.openAssignmentSubmission(that.currentAssignmentId || null); break;
          case "gradeAssignment": that.openGradingWindow(that.currentAssignmentId || null); break;
          */
        }
      });
    },

    toolbarCourses_reload() {
      const caps = permissionManager.getCapabilities();
      const mydata = [];

      // 通用功能：刷新课程
      mydata.push({ id: "refresh", icon: "mdi mdi-refresh", tooltip: "刷新课程列表" });

      // 权限检查：只有教务(academic)或教师(guider)可以添加课程
      if (caps.canCreateCourse) {
        mydata.push({ id: "addCourse", value: "添加课程", icon: "mdi mdi-plus", tooltip: "创建新课程" });
      }
    
      // 去重
      const seen = new Set();
      const final = mydata.filter(it => {
        if (seen.has(it.id)) return false; seen.add(it.id); return true;
      });
    
      this.datatoolbarCourses.parse(final);
    },

    toolbarCourses_destroy() {
      const that = this;
      this.datatoolbarCourses.removeAll();
      AwaitRedrawDHX().then(() => { that.toolbarCourses && (that.toolbarCourses.destructor(), that.toolbarCourses = null); });
    },

    // --- listCourses
    listCourses_init() { this.listCourses_create(); this.listCourses_event(); return this.listCourses; },
    listCourses_create() {
      const that = this;
      this.listCourses = new ListDHX(null, {
        data: this.datalistCourses,
        itemHeight: 100,
        template: item => {
          const statusColor = item.status === "active" ? "green" : "gray";
          const statusText = item.status === "active" ? "进行中" : "已结束";
          const roleBadge = item.roleDisplay ? `<span style="background:#e3f2fd;color:#1976d2;padding:2px 6px;border-radius:3px;font-size:11px;margin-left:8px">${item.roleDisplay}</span>` : '';
          return `
            <div style="padding:10px;border-bottom:1px solid #eee;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <h4 style="margin:0;color:#1976d2">${item.courseName}${roleBadge}</h4>
                <span style="color:${statusColor};font-size:12px">${statusText}</span>
              </div>
              <div style="color:#666;font-size:13px">教师：${item.creatorName || item.teacherName || '-'} · 作业：${item.assignmentCount||0}</div>
            </div>
          `;
        }
      });
      return this.listCourses;
    },

    listCourses_event() {
      const that = this;
      this.listCourses.events.on("afterSelect", id => {
        that.currentCourseId = id;
        that.toolbarAssignments_reload(id); // 根据选中课程的角色更新工具栏按钮
        that.listAssignments_reload(id);
        that.assignmentDetailView_showEmpty("请选择左侧作业查看详情");
      });
    },

    listCourses_reload() {
      const that = this;
      
      console.log('📋 listCourses_reload() 被调用 - 多角色数据合并模式');
      
      // 获取所有可用的 API 路径
      const urls = this.getApiPath('listCourses');
      console.log('🔍 可用的 API 路径:', urls);
      
      if (!Array.isArray(urls)) {
        // 降级到单路径模式
        console.log('⚠️ 降级到单路径模式');
        this.loadCoursesFromSingleUrl(urls);
        return;
      }
      
      // 多路径模式：并发调用所有API，然后合并数据
      const promises = urls.map(url => 
        AjaxDHX.get(url).then(res => {
          console.log(`✅ ${url} 响应:`, res.type, res.data?.courses?.length || 0);
          return res;
        }).catch(err => {
          console.warn(`⚠️ ${url} 调用失败:`, err);
          return { type: 'error', data: { courses: [] } };
        })
      );
      
      // 等待所有API调用完成
      Promise.all(promises).then(results => {
        const allCourses = [];
        const courseIds = new Set(); // 用于去重
        
        results.forEach((res, index) => {
          if (res.type === 'success' && res.data?.courses) {
            res.data.courses.forEach(course => {
              // 使用课程ID去重，避免重复显示
              if (!courseIds.has(course.id)) {
                courseIds.add(course.id);
                
                // 添加角色标识
                const url = urls[index];
                if (url.includes('/teacher/')) {
                  course.userRole = 'teacher';
                  course.roleDisplay = '教师';
                } else if (url.includes('/assistant/')) {
                  course.userRole = 'assistant';
                  course.roleDisplay = '助教';
                } else if (url.includes('/student/')) {
                  course.userRole = 'student';
                  course.roleDisplay = '学生';
                }
                
                allCourses.push(course);
              }
            });
          }
        });
        
        console.log(`✅ 合并后总课程数: ${allCourses.length}`);
        
        // 清空并重新加载数据
        that.datalistCourses.removeAll();
        that.datalistCourses.parse(allCourses);
        
        // 如果有课程，自动选择第一个
        if (allCourses.length > 0) {
          that.currentCourseId = allCourses[0].id;
          that.listCourses.selection.add(allCourses[0].id);
        }
        
      }).catch(err => {
        console.error('❌ 多API调用异常:', err);
        Helpers.alertX('获取课程失败: ' + err, '获取课程列表');
      });
    },
    
    // 降级方法：单路径模式（向后兼容）
    loadCoursesFromSingleUrl(url) {
      const that = this;
      
      AjaxDHX.get(url).then(res => {
        console.log('✅ API 响应类型:', res.type);
        console.log('✅ 课程数量:', res.data?.courses?.length || 0);
        
        switch (res.type) {
          case 'success':
            that.datalistCourses.removeAll();
            that.datalistCourses.parse(res.data.courses || []);
            console.log('✅ 课程数据已解析到 List');
            break;
          case 'warning':
            console.warn('⚠️ API 警告:', res.msg);
            Helpers.messageX(res.msg, '获取课程列表');
            break;
          case 'error':
            console.error('❌ API 错误:', res.msg);
            Helpers.alertX(res.msg, '获取课程列表');
            break;
        }
      }).catch(err => {
        console.error('❌ API 调用异常:', err);
        Helpers.alertX('获取课程失败: ' + err, '获取课程列表');
      });
    },

    listCourses_destroy() {
      const that = this;
      this.datalistCourses.removeAll();
      AwaitRedrawDHX().then(() => { that.listCourses && (that.listCourses.destroy(), that.listCourses = null); });
    },

    // --- toolbar assignments
    toolbarAssignments_init() { this.toolbarAssignments_create(); this.toolbarAssignments_event(); return this.toolbarAssignments; },
    toolbarAssignments_create() { this.toolbarAssignments = new ToolbarDHX(null, { data: this.datatoolbarAssignments }); return this.toolbarAssignments; },
    toolbarAssignments_event() {
      const that = this;
      this.toolbarAssignments.events.on('click', id => {
        switch (id) {
          case 'refreshAssignments':
            if (that.currentCourseId) that.listAssignments_reload(that.currentCourseId);
            break;
          case 'addAssignments':
            if (!that.currentCourseId) {
              Helpers.alertX('请先选择课程', '添加作业');
              return;
            }
            that.openAddAssignment(that.currentCourseId);
            break;
          case 'submitAssignment':
            that.openAssignmentSubmission(that.currentAssignmentId || null);
            break;
          case 'gradeAssignment':
            that.openGradingWindow(that.currentAssignmentId || null);
            break;
        }
      });
    },

    toolbarAssignments_reload(courseId = null) {
      const mydata = [];
      
      // 通用功能
      mydata.push({ id: "refreshAssignments", icon: "mdi mdi-refresh", tooltip: "刷新作业列表" });
      
      // 如果指定了课程ID,根据该课程的用户角色来显示按钮
      if (courseId) {
        const course = this.datalistCourses.getItem(courseId);
        const userRole = course?.userRole;
        
        console.log(`🔍 toolbarAssignments_reload - courseId: ${courseId}, userRole: ${userRole}`);
        
        switch (userRole) {
          case 'teacher':
            // 教师功能
            mydata.push({ id: "addAssignments", value: "添加作业", icon: "mdi mdi-plus", tooltip: "添加课程作业" });
            break;
            
          case 'assistant':
            // 助教功能
            mydata.push({ id: "addAssignments", value: "添加作业", icon: "mdi mdi-plus", tooltip: "添加课程作业" });
            mydata.push({ id: "gradeAssignment", value: "批改作业", icon: "mdi mdi-check", tooltip: "进入批改界面" });
            break;
            
          case 'student':
            // 学生功能
            // mydata.push({ id: "submitAssignment", value: "提交作业", icon: "mdi mdi-send", tooltip: "提交当前作业" });
            break;
        }
      } else {
        // 如果没有指定课程,使用全局权限作为后备(向后兼容)
        const caps = permissionManager.getCapabilities();
        
        if (caps.canCreateGuidedCategory) {
          mydata.push({ id: "addAssignments", value: "添加作业", icon: "mdi mdi-plus", tooltip: "添加课程作业" });
        }
        
        if (caps.canAuditArticle) {
          mydata.push({ id: "addAssignments", value: "添加作业", icon: "mdi mdi-plus" });
          mydata.push({ id: "gradeAssignment", value: "批改作业", icon: "mdi mdi-check", tooltip: "进入批改界面" });
        }
      }
      
      // 去重
      const seen = new Set();
      const final = mydata.filter(it => {
        if (seen.has(it.id)) return false; seen.add(it.id); return true;
      });
      
      this.datatoolbarAssignments.parse(final);
    },

    toolbarAssignments_destroy() { const that = this; this.datatoolbarAssignments.removeAll(); AwaitRedrawDHX().then(() => { that.toolbarAssignments && (that.toolbarAssignments.destructor(), that.toolbarAssignments = null); }); },

    // --- list assignments
    listAssignments_init() { this.listAssignments_create(); this.listAssignments_event(); return this.listAssignments; },
    listAssignments_create() {
      const that = this;
      this.listAssignments = new ListDHX(null, {
        data: this.datalistAssignments,
        itemHeight: 80,
        template: item => {
          const deadline = dayjs(item.dueDate || item.deadline).format('MM-DD HH:mm');
          
          // 获取当前课程的用户角色
          const course = that.datalistCourses.getItem(that.currentCourseId);
          const userRole = course?.userRole || 'student';
          
          if (userRole === 'student') {
            // 学生视图 - 显示提交状态和成绩
            const submissionInfo = item.submissionInfo || {};
            const gradingInfo = item.gradingInfo || {};
            
            const hasSubmitted = submissionInfo.articleId;
            const hasGraded = gradingInfo.score !== null && gradingInfo.score !== undefined;
            
            let statusBadge = '';
            let gradeDisplay = '';
            
            if (!hasSubmitted) {
              statusBadge = '<span style="background: #f44336; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">未提交</span>';
            } else if (hasGraded) {
              statusBadge = '<span style="background: #4caf50; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">已批改</span>';
              gradeDisplay = `<div style="font-size: 14px; font-weight: bold; color: #2e7d32; margin-top: 2px;">成绩: ${gradingInfo.score}</div>`;
            } else {
              statusBadge = '<span style="background: #ff9800; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;">待批改</span>';
            }
            
            return `
              <div style="padding:10px;border-bottom:1px solid #eee;">
                <div style="display:flex;justify-content:space-between;align-items:start;">
                  <div style="flex: 1;">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                      <strong>${item.assignmentName || item.title}</strong>
                      ${statusBadge}
                    </div>
                    <div style="font-size:12px;color:#666">截止：${deadline}</div>
                    ${gradeDisplay}
                  </div>
                </div>
              </div>
            `;
          } else {
            // 教师/助教视图 - 显示统计
            const statusColor = that.getAssignmentStatusColor(item.status);
            const statusText = that.getAssignmentStatusText(item.status);
            return `
              <div style="padding:10px;border-bottom:1px solid #eee;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div><strong>${item.assignmentName || item.title}</strong><div style="font-size:12px;color:#666">截止：${deadline}</div></div>
                  <div style="color:${statusColor}">${statusText}</div>
                </div>
              </div>
            `;
          }
        }
      });
      return this.listAssignments;
    },

    listAssignments_event() {
      const that = this;
      this.listAssignments.events.on('afterSelect', id => { that.currentAssignmentId = id; that.assignmentDetailView_load(id); });
    },

    listAssignments_reload(courseId) {
      const that = this;
      if (!courseId) { this.datalistAssignments.removeAll(); return; }

      // 获取当前课程的用户角色
      const course = this.datalistCourses.getItem(courseId);
      const userRole = course?.userRole || 'student'; // 从课程数据中获取角色
      
      // 根据课程角色选择API路径
      let apiPath;
      switch (userRole) {
        case 'teacher':
          apiPath = `/teacher/courses/${courseId}/assignments`;
          break;
        case 'assistant':
          apiPath = `/assistant/courses/${courseId}/assignments`;
          break;
        case 'student':
        default:
          apiPath = `/student/courses/${courseId}/assignments`;
          break;
      }
      
      console.log(`🔍 LayoutCourses - listAssignments_reload 从后端加载 (角色:${userRole}):`, apiPath);
      
      AjaxDHX.get(apiPath).then(res => {
        console.log('  ✅ API 响应:', res);
        switch (res.type) {
          case 'success': 
            // 先清空旧数据,避免重复
            that.datalistAssignments.removeAll();
            that.datalistAssignments.parse(res.data.assignments || []); 
            break;
          case 'warning': Helpers.messageX(res.msg, '获取作业列表'); break;
          case 'error': Helpers.alertX(res.msg, '获取作业列表'); break;
        }
      }).catch(err => { 
        console.error('  ❌ API 错误:', err);
        Helpers.alertX('获取作业失败: ' + err, '获取作业列表'); 
      });
    },

    listAssignments_destroy() { const that = this; this.datalistAssignments.removeAll(); AwaitRedrawDHX().then(() => { that.listAssignments && (that.listAssignments.destroy(), that.listAssignments = null); }); },

    // --- assignment detail
    assignmentDetailView_init() {
      const detailCell = this.layoutCourses.getCell('assignmentDetailPanel');
      detailCell.attachHTML(`<div id="assignmentDetailContent" style="padding:20px;height:100%;overflow:auto"><div style="text-align:center;padding:50px;color:#666"><span class="mdi mdi-book-open-outline" style="font-size:48px;display:block;margin-bottom:20px"></span><p>请从左侧选择课程和作业查看详情</p></div></div>`);
    },
    assignmentDetailView_showEmpty(message) { document.getElementById('assignmentDetailContent').innerHTML = `<div style="text-align:center;padding:50px;color:#666"><p>${message}</p></div>`; },
    
    assignmentDetailView_load(assignmentId) {
      const assignment = this.datalistAssignments.getItem(assignmentId);
      if (!assignment) {
        this.assignmentDetailView_showEmpty("作业不存在");
        return;
      }

      console.log('📄 加载作业详情，ID:', assignmentId, '数据:', assignment);
    
      const deadlineText = dayjs(assignment.dueDate || assignment.deadline).format("YYYY年MM月DD日 HH:mm");
      
      // 获取当前课程的用户角色
      const course = this.datalistCourses.getItem(this.currentCourseId);
      const userRole = course?.userRole || 'student';
      
      // 根据角色显示不同的详情视图
      if (userRole === 'student') {
        this.assignmentDetailView_loadForStudent(assignment, deadlineText);
      } else {
        this.assignmentDetailView_loadForTeacher(assignment, deadlineText);
      }
      setTimeout(() => {
  that.renderMermaidCharts();
}, 500);
    },
    
    // 学生视图 - 查看自己的提交和批改
    assignmentDetailView_loadForStudent(assignment, deadlineText) {
      const submissionInfo = assignment.submissionInfo || {};
      const gradingInfo = assignment.gradingInfo || {};
      
      const hasSubmitted = submissionInfo.articleId;
      const hasGraded = gradingInfo.score !== null && gradingInfo.score !== undefined;
      
      // 状态徽章
      let statusBadge = '';
      if (!hasSubmitted) {
        statusBadge = '<span style="background: #f44336; color: white; padding: 5px 12px; border-radius: 4px; font-size: 13px;">未提交</span>';
      } else if (hasGraded) {
        statusBadge = '<span style="background: #4caf50; color: white; padding: 5px 12px; border-radius: 4px; font-size: 13px;">已批改</span>';
      } else {
        statusBadge = '<span style="background: #ff9800; color: white; padding: 5px 12px; border-radius: 4px; font-size: 13px;">待批改</span>';
      }
      
      document.getElementById("assignmentDetailContent").innerHTML = `
        <div style="padding: 20px;">
          <!-- 作业标题和状态 -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #e0e0e0;">
            <div style="flex: 1;">
              <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 10px;">
                <h2 style="margin: 0; color: #1976d2;">${assignment.title || assignment.assignmentName}</h2>
                ${statusBadge}
              </div>
              <p style="margin: 0; color: #666; font-size: 14px;">${assignment.description || ""}</p>
            </div>
          </div>
    
          <!-- 截止时间 -->
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <div style="display: flex; align-items: center;">
              <span class="mdi mdi-calendar-clock" style="font-size: 20px; color: #856404; margin-right: 10px;"></span>
              <div>
                <strong style="color: #856404;">截止时间：</strong>
                <span style="color: #856404;">${deadlineText}</span>
              </div>
            </div>
          </div>
          
          <!-- 作业要求 -->
          <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
              <span class="mdi mdi-file-document-outline" style="margin-right: 8px;"></span>
              作业要求
            </h3>
            <div style="line-height: 1.6; color: #444; white-space: pre-wrap;">${assignment.content || "暂无具体要求"}</div>
          </div>
          
          <!-- 推荐范文入口 -->
          <div style="background: #fff8e1; border: 1px solid #ffd54f; border-radius: 8px; padding: 15px; margin-bottom: 20px; text-align: center;">
            <span class="mdi mdi-star" style="font-size: 24px; color: #f57c00; display: block; margin-bottom: 10px;"></span>
            <h4 style="margin: 0 0 10px 0; color: #e65100;">参考优秀作业</h4>
            <p style="margin: 0 0 15px 0; color: #666; font-size: 14px;">查看教师推荐的范文作业,学习优秀同学的写作思路</p>
            <button class="dhx_button dhx_button--color_warning dhx_button--size_medium" onclick="window.layoutCourses && window.layoutCourses.openRecommendedSubmissions(${assignment.id})">
              <span class="mdi mdi-format-list-bulleted"></span> 查看推荐范文
            </button>
          </div>
          
          ${hasSubmitted ? `
          <!-- 我的提交 -->
          <div style="background: #e3f2fd; border: 1px solid #90caf9; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
            <h3 style="margin: 0 0 15px 0; color: #1565c0; border-bottom: 1px solid #90caf9; padding-bottom: 10px;">
              <span class="mdi mdi-file-check-outline" style="margin-right: 8px;"></span>
              我的提交
            </h3>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
              <div>
                <div style="color: #666; font-size: 13px; margin-bottom: 5px;">提交时间</div>
                <div style="color: #333; font-weight: 500;">${submissionInfo.submittedAt ? dayjs(submissionInfo.submittedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}</div>
              </div>
              <div>
                <div style="color: #666; font-size: 13px; margin-bottom: 5px;">最后修改</div>
                <div style="color: #333; font-weight: 500;">${submissionInfo.lastModifiedAt ? dayjs(submissionInfo.lastModifiedAt).format('YYYY-MM-DD HH:mm:ss') : '-'}</div>
              </div>
            </div>
            <div style="margin-top: 15px;">
              <button class="dhx_button dhx_button--color_primary dhx_button--size_medium" onclick="window.layoutCourses && window.layoutCourses.openSubmissionDetail(${assignment.id})">
                <span class="mdi mdi-eye"></span> 查看提交详情
              </button>
            </div>
          </div>
          ` : `
          <!-- 未提交提示 -->
          <div style="background: #ffebee; border: 1px solid #ef9a9a; border-radius: 8px; padding: 20px; margin-bottom: 20px; text-align: center;">
            <span class="mdi mdi-alert-circle-outline" style="font-size: 48px; color: #c62828; display: block; margin-bottom: 15px;"></span>
            <h3 style="margin: 0 0 10px 0; color: #c62828;">您还未提交本次作业</h3>
            <p style="margin: 0; color: #666;">请在截止时间前完成提交</p>
            <div style="margin-top: 20px;">
              <button class="dhx_button dhx_button--color_primary dhx_button--size_medium" onclick="window.layoutCourses && window.layoutCourses.openSubmitAssignment(${assignment.id})">
                <span class="mdi mdi-upload"></span> 提交作业
              </button>
            </div>
          </div>
          `}
          
          ${hasGraded ? `
          <!-- 批改结果 -->
          <div style="background: #f1f8e9; border: 1px solid #aed581; border-radius: 8px; padding: 20px;">
            <h3 style="margin: 0 0 15px 0; color: #558b2f; border-bottom: 1px solid #aed581; padding-bottom: 10px;">
              <span class="mdi mdi-star-outline" style="margin-right: 8px;"></span>
              批改结果
            </h3>
            <div style="display: grid; grid-template-columns: auto 1fr; gap: 15px; align-items: start;">
              <div style="text-align: center; padding: 15px; background: white; border-radius: 8px; min-width: 120px;">
                <div style="color: #666; font-size: 13px; margin-bottom: 5px;">成绩</div>
                <div style="font-size: 36px; font-weight: bold; color: #2e7d32;">${gradingInfo.score}</div>
              </div>
              <div>
                <div style="color: #666; font-size: 13px; margin-bottom: 5px;">批改意见</div>
                <div style="background: white; padding: 15px; border-radius: 8px; line-height: 1.6; color: #333; white-space: pre-wrap;">${gradingInfo.comment || '暂无评语'}</div>
                ${gradingInfo.gradedAt ? `<div style="color: #888; font-size: 12px; margin-top: 10px;">批改时间: ${dayjs(gradingInfo.gradedAt).format('YYYY-MM-DD HH:mm:ss')}</div>` : ''}
              </div>
            </div>
          </div>
          ` : ''}
        </div>
      `;
    },
    
    // 教师/助教视图 - 查看统计和批改
    assignmentDetailView_loadForTeacher(assignment, deadlineText) {
      const totalStudents = assignment.totalStudents || 0;
      const submissionCount = assignment.submissionCount || 0;
      const pendingCount = assignment.pendingCount || 0;
      const submissionRate =
        totalStudents > 0 ? Math.round((submissionCount / totalStudents) * 100) : 0;

      document.getElementById("assignmentDetailContent").innerHTML = `
        <div style="padding: 20px;">
          <!-- 作业标题和操作按钮 -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #e0e0e0;">
            <div>
              <h2 style="margin: 0; color: #1976d2;">${assignment.title || assignment.assignmentName}</h2>
            </div>
            <div style="display: flex; gap: 10px;">
              <button class="dhx_button dhx_button--color_secondary dhx_button--size_medium" onclick="window.layoutCourses && window.layoutCourses.openGradingWindow(${assignment.id})">
                <span class="mdi mdi-pencil"></span> 编辑
              </button>
              <button class="dhx_button dhx_button--color_primary dhx_button--size_medium" onclick="window.layoutCourses && window.layoutCourses.openGradingWindow(${assignment.id})">
                <span class="mdi mdi-grading"></span> 查看提交
              </button>
            </div>
          </div>
    
          <!-- 作业统计信息 -->
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 25px;">
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #2196f3;">${totalStudents}</div>
              <div style="color: #666; font-size: 14px;">总学生数</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #4caf50;">${submissionCount}</div>
              <div style="color: #666; font-size: 14px;">已提交</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: #ff9800;">${pendingCount}</div>
              <div style="color: #666; font-size: 14px;">待批改</div>
            </div>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="font-size: 24px; font-weight: bold; color: ${
                submissionRate >= 80
                  ? "#4caf50"
                  : submissionRate >= 50
                  ? "#ff9800"
                  : "#f44336"
              };">${submissionRate}%</div>
              <div style="color: #666; font-size: 14px;">提交率</div>
            </div>
          </div>
            
          <!-- 截止时间 -->
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px; margin-bottom: 25px;">
            <div style="display: flex; align-items: center;">
              <span class="mdi mdi-calendar-clock" style="font-size: 20px; color: #856404; margin-right: 10px;"></span>
              <div>
                <strong style="color: #856404;">截止时间：</strong>
                <span style="color: #856404;">${deadlineText}</span>
              </div>
            </div>
          </div>
            
          <!-- 作业要求（可编辑） -->
          <div style="background: white; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;" id="assignmentContentSection">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 1px solid #e0e0e0;">
              <h3 style="margin: 0; color: #333;">
                <span class="mdi mdi-file-document-outline" style="margin-right: 8px;"></span>
                作业要求
              </h3>
              <button id="btnEditContent" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_small" onclick="window.layoutCourses && window.layoutCourses.toggleEditAssignmentContent(${assignment.id})">
                <span class="mdi mdi-pencil"></span> 编辑
              </button>
            </div>
            <div id="assignmentContentDisplay" style="line-height: 1.6; color: #444; white-space: pre-wrap;">${assignment.description || "暂无具体要求"}</div>
            <div id="assignmentContentEdit" style="display: none;">
              <textarea id="assignmentContentTextarea" class="dhx_input" style="width: 100%; min-height: 200px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; font-family: inherit; font-size: 14px; line-height: 1.6;">${assignment.description || ""}</textarea>
              <div style="margin-top: 15px; display: flex; gap: 10px; justify-content: flex-end;">
                <button id="btnCancelEdit" class="dhx_button dhx_button--view_flat dhx_button--color_secondary dhx_button--size_medium">
                  <span class="mdi mdi-close"></span> 取消
                </button>
                <button id="btnSaveContent" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_medium">
                  <span class="mdi mdi-check"></span> 保存
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      
      // 延迟绑定编辑功能的按钮事件
      setTimeout(() => {
        const btnCancelEdit = document.getElementById('btnCancelEdit');
        const btnSaveContent = document.getElementById('btnSaveContent');
        
        if (btnCancelEdit) {
          btnCancelEdit.onclick = () => {
            document.getElementById('assignmentContentDisplay').style.display = 'block';
            document.getElementById('assignmentContentEdit').style.display = 'none';
            document.getElementById('btnEditContent').style.display = 'block';
          };
        }
        
        if (btnSaveContent) {
          btnSaveContent.onclick = () => {
            window.layoutCourses && window.layoutCourses.saveAssignmentContent(assignment.id);
          };
        }
      }, 100);
    },

    assignmentDetailView_destroy() {},

    // 切换作业要求的编辑模式
    toggleEditAssignmentContent(assignmentId) {
      const displayDiv = document.getElementById('assignmentContentDisplay');
      const editDiv = document.getElementById('assignmentContentEdit');
      const btnEdit = document.getElementById('btnEditContent');
      
      if (!displayDiv || !editDiv || !btnEdit) {
        console.error('❌ 无法找到编辑区域元素');
        return;
      }
      
      // 切换显示/隐藏
      displayDiv.style.display = 'none';
      editDiv.style.display = 'block';
      btnEdit.style.display = 'none';
      
      // 聚焦到文本框
      const textarea = document.getElementById('assignmentContentTextarea');
      if (textarea) {
        textarea.focus();
        // 光标移到文本末尾
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      }
    },
    
    // 保存作业要求内容
    saveAssignmentContent(assignmentId) {
      const that = this;
      const textarea = document.getElementById('assignmentContentTextarea');
      
      if (!textarea) {
        Helpers.alertX('无法获取编辑内容', '保存失败');
        return;
      }
      
      const newContent = textarea.value.trim();
      
      console.log('💾 保存作业要求，ID:', assignmentId, '内容长度:', newContent.length);
      
      // 获取 CSRF Token
      const csrfToken = document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
                     || document.querySelector('meta[name="csrf-token"]')?.content 
                     || '';
      
      const requestData = {
        description: newContent,
        _token: csrfToken
      };
      
      // 禁用保存按钮
      const btnSave = document.getElementById('btnSaveContent');
      if (btnSave) {
        btnSave.disabled = true;
        btnSave.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 保存中...';
      }
      
      // 根据用户角色选择API路径
      const course = this.datalistCourses.getItem(this.currentCourseId);
      const userRole = course?.userRole || 'teacher';
      
      let apiPath;
      if (userRole === 'assistant') {
        apiPath = `/assistant/assignments/${assignmentId}/update`;
      } else {
        apiPath = `/teacher/assignments/${assignmentId}/update`;
      }
      
      // 发送更新请求
      AjaxDHX.put(apiPath, requestData)
        .then(res => {
          console.log('✅ 更新作业要求响应:', res);
          
          if (res.type === 'success') {
            Helpers.messageX('作业要求更新成功', '提示');
            
            // 更新本地数据
            const assignment = that.datalistAssignments.getItem(assignmentId);
            if (assignment) {
              assignment.description = newContent;
              that.datalistAssignments.update(assignmentId, assignment);
            }
            
            // 更新显示区域
            const displayDiv = document.getElementById('assignmentContentDisplay');
            if (displayDiv) {
              displayDiv.innerHTML = newContent || '暂无具体要求';
            }
            
            // 切换回查看模式
            document.getElementById('assignmentContentDisplay').style.display = 'block';
            document.getElementById('assignmentContentEdit').style.display = 'none';
            document.getElementById('btnEditContent').style.display = 'block';
            
          } else {
            Helpers.alertX(res.msg || '更新失败', '错误');
          }
          
          // 恢复保存按钮
          if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<span class="mdi mdi-check"></span> 保存';
          }
        })
        .catch(err => {
          console.error('❌ 更新作业要求失败:', err);
          Helpers.alertX('更新失败: ' + err, '错误');
          
          // 恢复保存按钮
          if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<span class="mdi mdi-check"></span> 保存';
          }
        });
    },

    // --- Student Actions ---
    openSubmissionDetail(assignmentId) {
      const that = this;
      if (!assignmentId) {
        Helpers.alertX('无法获取作业信息');
        return;
      }
      
      console.log('📋 打开提交详情，作业ID:', assignmentId);
      
      // 从后端获取提交详情
      AjaxDHX.get(`/student/assignments/${assignmentId}/submission`).then(res => {
        console.log('  ✅ 提交详情API响应:', res);
        if (res.type === 'success') {
          that.windowSubmissionDetail_create(res.data);
        } else {
          Helpers.alertX(res.msg || '获取提交详情失败', '提交详情');
        }
      }).catch(err => {
        console.error('  ❌ 获取提交详情错误:', err);
        Helpers.alertX('获取提交详情失败: ' + err, '提交详情');
      });
    },
    
    windowSubmissionDetail_create(data) {
      const that = this;
      
      const assignment = data.assignment || {};
      const submission = data.submission || {};
      const grading = data.grading || {};
      
      const hasGraded = grading.score !== null && grading.score !== undefined;
      
      // 创建窗口
      this.windowSubmissionDetail = new WindowDHX({
        width: 900,
        height: 700,
        title: '我的提交详情 - ' + (assignment.title || '作业'),
        modal: true,
        closable: true
      });
      
      // 构建HTML内容
      let htmlContent = `
        <div style="padding: 25px; height: 100%; overflow-y: auto;">
          <!-- 作业信息 -->
          <div style="background: #e3f2fd; border-left: 4px solid #1976d2; padding: 15px; margin-bottom: 20px; border-radius: 4px;">
            <h3 style="margin: 0 0 10px 0; color: #1565c0;">
              <span class="mdi mdi-book-outline"></span> ${assignment.title}
            </h3>
            <p style="margin: 0; color: #666; line-height: 1.5;">${assignment.description || ''}</p>
            <div style="margin-top: 10px; color: #666; font-size: 13px;">
              截止时间: ${dayjs(assignment.deadline).format('YYYY-MM-DD HH:mm:ss')}
            </div>
          </div>
          
          <!-- 提交信息 -->
          <div style="background: white; border: 1px solid #e0e0e0; padding: 20px; margin-bottom: 20px; border-radius: 8px;">
            <h4 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
              <span class="mdi mdi-file-check"></span> 提交信息
            </h4>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
              <div>
                <div style="color: #999; font-size: 13px; margin-bottom: 5px;">提交时间</div>
                <div style="color: #333;">${dayjs(submission.submittedAt).format('YYYY-MM-DD HH:mm:ss')}</div>
              </div>
              <div>
                <div style="color: #999; font-size: 13px; margin-bottom: 5px;">最后修改</div>
                <div style="color: #333;">${dayjs(submission.lastModifiedAt).format('YYYY-MM-DD HH:mm:ss')}</div>
              </div>
              <div style="grid-column: 1 / -1;">
                <div style="color: #999; font-size: 13px; margin-bottom: 5px;">提交状态</div>
                <div>
                  <span style="background: ${submission.status === 'confirmed' ? '#4caf50' : '#ff9800'}; color: white; padding: 4px 12px; border-radius: 4px; font-size: 13px;">
                    ${submission.status === 'confirmed' ? '已确认' : submission.status === 'applied' ? '已提交' : '草稿'}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 提交内容 -->
          <div style="background: white; border: 1px solid #e0e0e0; padding: 20px; margin-bottom: 20px; border-radius: 8px;">
            <h4 style="margin: 0 0 15px 0; color: #333; border-bottom: 1px solid #e0e0e0; padding-bottom: 10px;">
              <span class="mdi mdi-text-box"></span> 提交内容
            </h4>
            <div style="line-height: 1.8; color: #444; white-space: pre-wrap;">${submission.content || '(无内容)'}</div>
          </div>
          
          ${hasGraded ? `
          <!-- 批改结果 -->
          <div style="background: #f1f8e9; border: 1px solid #aed581; padding: 20px; border-radius: 8px;">
            <h4 style="margin: 0 0 15px 0; color: #558b2f; border-bottom: 1px solid #aed581; padding-bottom: 10px;">
              <span class="mdi mdi-star"></span> 批改结果
            </h4>
            <div style="display: grid; grid-template-columns: 150px 1fr; gap: 20px;">
              <div style="text-align: center; padding: 20px; background: white; border-radius: 8px;">
                <div style="color: #666; font-size: 14px; margin-bottom: 10px;">成绩</div>
                <div style="font-size: 48px; font-weight: bold; color: #2e7d32;">${grading.score}</div>
              </div>
              <div>
                <div style="color: #666; font-size: 14px; margin-bottom: 10px;">批改意见</div>
                <div style="background: white; padding: 15px; border-radius: 8px; line-height: 1.8; color: #333; white-space: pre-wrap; min-height: 100px;">${grading.comment || '(教师未填写评语)'}</div>
                <div style="margin-top: 10px; color: #888; font-size: 12px;">
                  批改时间: ${dayjs(grading.gradedAt).format('YYYY-MM-DD HH:mm:ss')}
                </div>
              </div>
            </div>
          </div>
          ` : `
          <!-- 未批改提示 -->
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; border-radius: 8px; text-align: center;">
            <span class="mdi mdi-clock-outline" style="font-size: 48px; color: #856404; display: block; margin-bottom: 10px;"></span>
            <h4 style="margin: 0 0 5px 0; color: #856404;">批改中</h4>
            <p style="margin: 0; color: #856404;">您的作业正在批改中,请耐心等待...</p>
          </div>
          `}
        </div>
      `;
      this.windowSubmissionDetail.attachHTML(htmlContent);
      this.windowSubmissionDetail.show();
    },
    // --- windows / actions (minimal implementations)
    openAssignmentSubmission(assignmentId) {
      if (!assignmentId) { Helpers.alertX('请先选择要提交的作业'); return; }
      this.windowAssignmentSubmission_create(assignmentId);
    },
    windowAssignmentSubmission_create(assignmentId) {
      const that = this;
      this.windowAssignmentSubmission = new WindowDHX({ width: 760, height: 520, title: '提交作业', modal: true, html: `<div style="padding:20px">请在此处提交作业（演示）</div>` });
      this.windowAssignmentSubmission.events.on('click', id => { if (id === 'submit') { that.windowAssignmentSubmission.close(); } });
    },

    openAddCourse() {
      const that = this;
      
      console.log('🎯 打开创建课程窗口');
      
      // 创建窗口
      this.windowAddCourse = new WindowDHX({
        width: 800,
        height: 600,
        title: '创建新课程',
        modal: true,
        closable: true
      });
      
      // 创建表单
      this.formAddCourse = new FormDHX(null, {
        css: 'dhx_widget--bordered dhx_widget--bg_white',
        padding: 20,
        rows: [
          {
            type: 'input',
            name: 'courseName',
            label: '课程名称',
            labelPosition: 'top',
            placeholder: '请输入课程名称（必填）',
            required: true,
            validation: (value) => value && value.trim().length > 0
          },
          {
            type: 'textarea',
            name: 'description',
            label: '课程描述',
            labelPosition: 'top',
            placeholder: '请输入课程描述和教学目标...',
            height: 120
          },
          {
            type: 'input',
            name: 'teacherName',
            label: '授课教师',
            labelPosition: 'top',
            placeholder: '请输入教师姓名',
            required: true
          },
          {
            type: 'datepicker',
            name: 'startDate',
            label: '开始日期',
            labelPosition: 'top',
            dateFormat: '%Y-%m-%d',
            value: new Date(),
            required: true
          },
          {
            type: 'datepicker',
            name: 'endDate',
            label: '结束日期',
            labelPosition: 'top',
            dateFormat: '%Y-%m-%d',
            value: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 默认90天后
            required: true
          },
          {
            type: 'select',
            name: 'status',
            label: '课程状态',
            labelPosition: 'top',
            options: [
              { value: 'active', content: '进行中' },
              { value: 'inactive', content: '已结束' },
              { value: 'draft', content: '草稿' }
            ],
            value: 'active'
          },
          {
            type: 'input',
            name: 'maxStudents',
            label: '最大学生数',
            labelPosition: 'top',
            placeholder: '例如：50（可选）',
            inputType: 'number',
            min: 1
          },
          {
            type: 'container',
            padding: '20px 0 0 0',
            html: '<div style="border-top:1px solid #e0e0e0;padding-top:15px;display:flex;justify-content:flex-end;gap:10px;">' +
                  '<button id="btnCancelAddCourse" class="dhx_button dhx_button--view_flat dhx_button--color_secondary dhx_button--size_medium">取消</button>' +
                  '<button id="btnSubmitAddCourse" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_medium">创建课程</button>' +
                  '</div>'
          }
        ]
      });
      
      // 将表单附加到窗口
      this.windowAddCourse.attach(this.formAddCourse);
      
      // 绑定按钮事件
      setTimeout(() => {
        // 取消按钮
        const btnCancel = document.getElementById('btnCancelAddCourse');
        if (btnCancel) {
          btnCancel.onclick = () => {
            that.windowAddCourse.hide();
          };
        }
        
        // 提交按钮
        const btnSubmit = document.getElementById('btnSubmitAddCourse');
        if (btnSubmit) {
          btnSubmit.onclick = () => {
            that.submitAddCourse();
          };
        }
      }, 100);
      
      // 显示窗口
      this.windowAddCourse.show();
    },
    
    // 提交创建课程
    submitAddCourse() {
      const that = this;
      
      // 验证表单
      if (!this.formAddCourse.validate()) {
        Helpers.alertX('请填写必填项', '表单验证');
        return;
      }
      
      // 获取表单数据
      const formData = this.formAddCourse.getValue();
      
      console.log('📤 提交创建课程请求:', formData);
      
      // 验证日期
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      if (endDate <= startDate) {
        Helpers.alertX('结束日期必须晚于开始日期', '日期验证');
        return;
      }
      
      // 格式化日期
      const formatDate = (date) => {
        return date.getFullYear() + '-' + 
               String(date.getMonth() + 1).padStart(2, '0') + '-' + 
               String(date.getDate()).padStart(2, '0');
      };
      
      // 获取 CSRF Token
      const csrfToken = document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
                     || document.querySelector('meta[name="csrf-token"]')?.content 
                     || '';
      
      // 构建请求数据
      const requestData = {
        courseName: formData.courseName,
        description: formData.description || '',
        teacherName: formData.teacherName,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        status: formData.status || 'active',
        maxStudents: formData.maxStudents ? parseInt(formData.maxStudents) : null,
        _token: csrfToken
      };
      
      console.log('📤 发送到后端的数据:', requestData);
      
      // 禁用提交按钮，防止重复提交
      const btnSubmit = document.getElementById('btnSubmitAddCourse');
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 创建中...';
      }
      
      // 根据用户角色选择API路径
      const caps = permissionManager.getCapabilities();
      let apiPath;
      
      if (caps.isAcademic) {
        // 教务人员使用教务API（可为其他教师创建课程）
        apiPath = '/academic/courses';
        console.log('📍 使用教务API创建课程');
      } else if (caps.isTeacher) {
        // 教师使用教师API（为自己创建课程）
        apiPath = '/teacher/courses';
        console.log('📍 使用教师API创建课程');
      } else {
        Helpers.alertX('您没有创建课程的权限', '权限不足');
        if (btnSubmit) {
          btnSubmit.disabled = false;
          btnSubmit.innerHTML = '创建课程';
        }
        return;
      }
      
      // 发送POST请求
      AjaxDHX.post(apiPath, requestData)
        .then(res => {
          console.log('✅ API响应:', res);
          
          if (res.type === 'success') {
            Helpers.messageX('课程创建成功', '提示');
            
            // 关闭窗口
            that.windowAddCourse.hide();
            
            // 刷新课程列表
            that.listCourses_reload();
            
            // 清理表单和窗口
            setTimeout(() => {
              if (that.formAddCourse) {
                that.formAddCourse.destructor();
                that.formAddCourse = null;
              }
              if (that.windowAddCourse) {
                that.windowAddCourse.destructor();
                that.windowAddCourse = null;
              }
            }, 300);
          } else {
            Helpers.alertX(res.msg || '创建失败', '错误');
            // 恢复提交按钮
            if (btnSubmit) {
              btnSubmit.disabled = false;
              btnSubmit.innerHTML = '创建课程';
            }
          }
        })
        .catch(err => {
          console.error('❌ 请求失败:', err);
          Helpers.alertX('创建课程失败: ' + err, '错误');
          // 恢复提交按钮
          if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '创建课程';
          }
        });
    },

    // 添加作业窗口
    openAddAssignment(courseId) {
      const that = this;
      
      console.log('🎯 打开添加作业窗口，课程ID:', courseId);
      
      // 创建窗口
      this.windowAddAssignment = new WindowDHX({
        width: 700,
        height: 500,
        title: '添加作业',
        modal: true,
        closable: true
      });
      
      // 创建表单
      this.formAddAssignment = new FormDHX(null, {
        css: 'dhx_widget--bordered dhx_widget--bg_white',
        padding: 20,
        rows: [
          {
            type: 'input',
            name: 'title',
            label: '作业标题',
            labelPosition: 'top',
            placeholder: '请输入作业标题（必填）',
            required: true,
            validation: (value) => value && value.trim().length > 0
          },
          {
            type: 'textarea',
            name: 'description',
            label: '作业描述',
            labelPosition: 'top',
            placeholder: '请输入作业要求和说明...',
            height: 150
          },
          {
            type: 'datepicker',
            name: 'dueDate',
            label: '截止时间',
            labelPosition: 'top',
            dateFormat: '%Y-%m-%d %H:%i',
            timePicker: true,
            value: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 默认7天后
            required: true
          },
          {
            type: 'container',
            padding: '20px 0 0 0',
            html: '<div style="border-top:1px solid #e0e0e0;padding-top:15px;display:flex;justify-content:flex-end;gap:10px;">' +
                  '<button id="btnCancelAddAssignment" class="dhx_button dhx_button--view_flat dhx_button--color_secondary dhx_button--size_medium">取消</button>' +
                  '<button id="btnSubmitAddAssignment" class="dhx_button dhx_button--view_flat dhx_button--color_primary dhx_button--size_medium">创建作业</button>' +
                  '</div>'
          }
        ]
      });
      
      // 将表单附加到窗口
      this.windowAddAssignment.attach(this.formAddAssignment);
      
      // 绑定按钮事件
      setTimeout(() => {
        // 取消按钮
        const btnCancel = document.getElementById('btnCancelAddAssignment');
        if (btnCancel) {
          btnCancel.onclick = () => {
            that.windowAddAssignment.hide();
          };
        }
        
        // 提交按钮
        const btnSubmit = document.getElementById('btnSubmitAddAssignment');
        if (btnSubmit) {
          btnSubmit.onclick = () => {
            that.submitAddAssignment(courseId);
          };
        }
      }, 100);
      
      // 显示窗口
      this.windowAddAssignment.show();
    },
    
    // 提交添加作业
    submitAddAssignment(courseId) {
      const that = this;
      
      // 验证表单
      if (!this.formAddAssignment.validate()) {
        Helpers.alertX('请填写必填项', '表单验证');
        return;
      }
      
      // 获取表单数据
      const formData = this.formAddAssignment.getValue();
      
      console.log('📤 提交添加作业请求:', formData);
      
      // 格式化截止时间
      let dueDateStr = '';
      if (formData.dueDate) {
        const date = new Date(formData.dueDate);
        dueDateStr = date.getFullYear() + '-' + 
                     String(date.getMonth() + 1).padStart(2, '0') + '-' + 
                     String(date.getDate()).padStart(2, '0') + ' ' +
                     String(date.getHours()).padStart(2, '0') + ':' +
                     String(date.getMinutes()).padStart(2, '0') + ':00';
      }
      
      // 构建请求数据
      // 直接从页面获取 CSRF token (页面使用 X-CSRF-TOKEN 而非 csrf-token)
      const csrfToken = document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
                     || document.querySelector('meta[name="csrf-token"]')?.content 
                     || '';
      
      const requestData = {
        title: formData.title,
        description: formData.description || '',
        dueDate: dueDateStr,
        _token: csrfToken  // 添加 CSRF Token
      };
      
      console.log('📤 发送到后端的数据:', requestData);
      
      // 禁用提交按钮，防止重复提交
      const btnSubmit = document.getElementById('btnSubmitAddAssignment');
      if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 创建中...';
      }
      
      // 发送POST请求
      AjaxDHX.post(`/teacher/courses/${courseId}/assignments`, requestData)
        .then(res => {
          console.log('✅ API响应:', res);
          
          if (res.type === 'success') {
            Helpers.messageX('作业创建成功', '提示');
            
            // 关闭窗口
            that.windowAddAssignment.hide();
            
            // 刷新作业列表
            that.listAssignments_reload(courseId);
            
            // 清理表单和窗口
            setTimeout(() => {
              if (that.formAddAssignment) {
                that.formAddAssignment.destructor();
                that.formAddAssignment = null;
              }
              if (that.windowAddAssignment) {
                that.windowAddAssignment.destructor();
                that.windowAddAssignment = null;
              }
            }, 300);
          } else {
            Helpers.alertX(res.msg || '创建失败', '错误');
            // 恢复提交按钮
            if (btnSubmit) {
              btnSubmit.disabled = false;
              btnSubmit.innerHTML = '创建作业';
            }
          }
        })
        .catch(err => {
          console.error('❌ 请求失败:', err);
          Helpers.alertX('创建作业失败: ' + err, '错误');
          // 恢复提交按钮
          if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '创建作业';
          }
        });
    },

    openGradingWindow(assignmentId) {
      const that = this;
      
       // 添加调试日志
      console.log('🎯 openGradingWindow 被调用，assignmentId:', assignmentId);
      console.log('🎯 window.layoutCourses 存在:', !!window.layoutCourses);
      
      if (!assignmentId) { 
        console.warn('⚠️ assignmentId 为空');
        Helpers.alertX('请先选择要批改的作业'); 
        return; 
      }

      console.log('✅ 开始创建批改窗口...');

      // 创建弹窗用于展示所有提交
      this.windowGrading = new WindowDHX({
        width: 1000,
        height: 700,
        title: '查看已提交作业',
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div id="submittedWrapper" style="width:100%;height:100%;display:flex;flex-direction:column;">
            <div id="assignmentHeader" style="padding:15px;border-bottom:1px solid #eee;background:#f8f9fa;">
              <h3 id="assignmentTitle" style="margin:0;color:#1976d2;"></h3>
              <p id="assignmentDescription" style="margin:6px 0 0 0;color:#666;"></p>
            </div>
            <div id="submissionsContainer" style="flex:1;overflow-y:auto;padding:10px;background:#fff;"></div>
          </div>
        `,
        buttons: [
          { id: 'close', value: '关闭', css: 'dhx_button--color_primary' }
        ]
      });

      console.log('✅ 窗口已创建');

      this.windowGrading.events.on('click', id => {
        console.log('🖱️ 窗口按钮点击:', id);
        if (id === 'close') {
          that.windowGrading.hide();
        }
      });

      console.log('✅ 开始显示窗口...');
      this.windowGrading.show();
      console.log('✅ 窗口已显示');

      // 加载并渲染提交
      console.log('📡 开始加载提交数据...');
      this.loadSubmittedAssignments(assignmentId);
    },

    // 加载指定作业的所有已提交项（教师/助教视角）
    loadSubmittedAssignments(assignmentId) {
      const that = this;
      const title = '加载已提交作业';

      AjaxDHX.get(`/teacher/assignments/${assignmentId}/submitted`)
        .then(res => {
          switch (res.type) {
            case 'success':
              const data = res.data || {};
              const assignment = data.assignment || {};
              const submissions = data.submittedAssignments || [];

              // 填充头部信息
              const titleEl = document.getElementById('assignmentTitle');
              const descEl = document.getElementById('assignmentDescription');
              if (titleEl) titleEl.textContent = assignment.name || `作业 #${assignment.id || ''}`;
              if (descEl) descEl.textContent = assignment.description || '';

              // 渲染提交列表
              that.renderSubmittedList(submissions);
              break;
            case 'warning':
              Helpers.messageX(res.msg, title);
              break;
            case 'error':
              Helpers.alertX(res.msg, title);
              break;
          }
        })
        .catch(err => {
          Helpers.alertX('发生意外错误: ' + err, title);
        });
    },

    // 将后端返回的提交数组渲染到窗口中
    renderSubmittedList(submissions) {
      const that = this;
      const container = document.getElementById('submissionsContainer');
      if (!container) return;
      if (!submissions || submissions.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:50px;color:#666;">
            <span class="mdi mdi-account-group" style="font-size:48px;display:block;margin-bottom:20px;"></span>
            <p>暂无学生提交</p>
          </div>
        `;
        return;
      }

      // 清空容器
      container.innerHTML = '';

      // 为每个提交创建 DOM 元素
      submissions.forEach(item => {
        const student = item.studentInfo || {};
        const sub = item.submissionInfo || {};
        const grade = item.gradingInfo || {};

        const status = sub.submissionStatus || '';
        const submittedAt = sub.submittedAt || '';
        const title = sub.submissionTitle || '';
        const content = sub.submissionContent || '';
        const excerpt = content.replace(/<[^>]+>/g, '').slice(0, 300);
        const latestScore = grade.latestScore ?? '未评分';
        const latestComment = grade.latestComment || '';
        const articleId = sub.articleId || 0;

        // 创建提交项容器
        const itemDiv = document.createElement('div');
        itemDiv.className = 'submission-item';
        itemDiv.style.cssText = 'padding:15px;border-bottom:1px solid #eee;';

        itemDiv.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <div style="display: flex; align-items: center; gap: 10px;">
                <h4 style="margin:0;color:#1976d2;">${student.studentName || student.studentAccount || '匿名'}</h4>
                ${sub.isRecommended ? '<span style="background: #ff9800; color: white; padding: 3px 8px; border-radius: 3px; font-size: 11px;"><span class="mdi mdi-star"></span> 推荐范文</span>' : ''}
              </div>
              <div style="color:#666;font-size:13px;margin-top:6px;">学号: ${student.studentAccount || '-'}</div>
            </div>
            <div style="text-align:right">
              <div style="color:#666;font-size:13px;margin-bottom:6px;">提交时间: ${submittedAt}</div>
              <div style="font-size:13px;color:${latestScore === '未评分' ? '#ff9800' : '#4caf50'};">评分: ${latestScore}</div>
            </div>
          </div>
          <div style="color:#333;font-size:14px;margin-bottom:8px;font-weight:500;">${title}</div>
          <div style="color:#666;font-size:13px;margin-bottom:8px;">${excerpt}${content.length > 300 ? '...' : ''}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div style="color:#444;font-size:13px;">最新评语: ${latestComment || '暂无'}</div>
            <div>
              <button class="dhx_button dhx_button--view_flat dhx_button--color_primary view-submission-btn">查看</button>
            </div>
          </div>
        `;

        // 绑定查看按钮的点击事件（使用 DOM 事件而非内联 onclick）
        const viewBtn = itemDiv.querySelector('.view-submission-btn');
        if (viewBtn) {
          viewBtn.addEventListener('click', function() {
            console.log('🖱️ 点击查看按钮，文章ID:', articleId);
            that.openSubmissionDetail(articleId, item);
          });
        }

        container.appendChild(itemDiv);
      });
    },

    // 打开提交详情窗口
    openSubmissionDetail(articleId, submissionData) {
      console.log('📄 打开提交详情，文章ID:', articleId);
      console.log('📄 提交数据:', submissionData);
      
      const that = this;
      const student = submissionData.studentInfo || {};
      const sub = submissionData.submissionInfo || {};
      const grade = submissionData.gradingInfo || {};

      // 创建详情窗口
      this.windowSubmissionDetail = new WindowDHX({
        width: 900,
        height: 700,
        title: `查看提交 - ${student.studentName || '学生'}`,
        modal: true,
        resizable: true,
        movable: true,
        html: `
          <div style="padding:20px;height:100%;overflow-y:auto;">
            <!-- 学生信息 -->
            <div style="background:#f8f9fa;padding:15px;border-radius:8px;margin-bottom:20px;">
              <h3 style="margin:0 0 10px 0;color:#1976d2;">学生信息</h3>
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
                <div><strong>姓名:</strong> ${student.studentName || '-'}</div>
                <div><strong>学号:</strong> ${student.studentAccount || '-'}</div>
              </div>
            </div>

            <!-- 提交信息 -->
            <div style="background:#fff;border:1px solid #e0e0e0;border-radius:8px;padding:15px;margin-bottom:20px;">
              <h3 style="margin:0 0 10px 0;color:#333;">提交内容</h3>
              <div style="margin-bottom:10px;"><strong>标题:</strong> ${sub.submissionTitle || '-'}</div>
              <div style="margin-bottom:10px;color:#666;font-size:13px;">提交时间: ${sub.submittedAt || '-'}</div>
              <div style="border-top:1px solid #e0e0e0;padding-top:15px;line-height:1.6;">
                ${sub.submissionContent || '无内容'}
              </div>
            </div>

            <!-- 评分信息 -->
            <div style="background:#fff3cd;border:1px solid #ffeaa7;border-radius:8px;padding:15px;margin-bottom:20px;">
              <h3 style="margin:0 0 10px 0;color:#856404;">评分信息</h3>
              <div style="margin-bottom:10px;"><strong>分数:</strong> <span style="color:#4caf50;font-size:18px;font-weight:bold;">${grade.latestScore ?? '未评分'}</span></div>
              <div><strong>评语:</strong> ${grade.latestComment || '暂无评语'}</div>
              <div style="margin-top:10px;color:#666;font-size:13px;">批改时间: ${grade.lastGradedAt || '-'}</div>
            </div>

            <!-- 批改表单（教师/助教可用） -->
            <div style="background:#e3f2fd;border:1px solid #90caf9;border-radius:8px;padding:15px;">
              <h3 style="margin:0 0 15px 0;color:#1976d2;">批改作业</h3>
              <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:5px;font-weight:bold;">评分 (0-100):</label>
                <input type="number" id="gradeScore" min="0" max="100" value="${grade.latestScore || ''}" 
                       class="dhx_input" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:4px;">
              </div>
              <div style="margin-bottom:15px;">
                <label style="display:block;margin-bottom:5px;font-weight:bold;">评语:</label>
                <textarea id="gradeComment" rows="4" class="dhx_input" 
                          style="width:100%;padding:8px;border:1px solid #ccc;border-radius:4px;">${grade.latestComment || ''}</textarea>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <button id="btnRecommend" class="dhx_button dhx_button--color_warning dhx_button--size_medium" ${!grade.latestScore ? 'disabled' : ''}>
                  <span class="mdi mdi-star"></span> ${sub.isRecommended ? '取消推荐' : '推荐为范文'}
                </button>
                <button id="btnSaveGrade" class="dhx_button dhx_button--color_primary dhx_button--size_medium">
                  <span class="mdi mdi-check"></span> 保存批改
                </button>
              </div>
            </div>
          </div>
        `,
        buttons: [
          { id: 'close', value: '关闭', css: 'dhx_button--color_secondary' }
        ]
      });

      // 绑定窗口事件
      this.windowSubmissionDetail.events.on('click', id => {
        if (id === 'close') {
          that.windowSubmissionDetail.hide();
        }
      });

      // 显示窗口
      this.windowSubmissionDetail.show();

      // 绑定保存批改按钮
      setTimeout(() => {
        const btnSave = document.getElementById('btnSaveGrade');
        if (btnSave) {
          btnSave.addEventListener('click', function() {
            that.submitGrading(articleId, submissionData);
          });
        }
        
        // 绑定推荐按钮
        const btnRecommend = document.getElementById('btnRecommend');
        if (btnRecommend) {
          btnRecommend.addEventListener('click', function() {
            that.toggleRecommendation(articleId, sub.isRecommended, submissionData);
          });
        }
      }, 100);
    },
    
    // 切换推荐状态
    toggleRecommendation(articleId, currentlyRecommended, submissionData) {
      const that = this;
      
      console.log('⭐ 切换推荐状态，文章ID:', articleId, '当前状态:', currentlyRecommended);
      
      const action = currentlyRecommended ? '取消推荐' : '推荐为范文';
      
      // 获取 CSRF Token
      const csrfToken = document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
                     || document.querySelector('meta[name="csrf-token"]')?.content 
                     || '';
      
      // 禁用按钮
      const btnRecommend = document.getElementById('btnRecommend');
      if (btnRecommend) {
        btnRecommend.disabled = true;
        btnRecommend.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 处理中...';
      }
      
      // 发送请求
      AjaxDHX.post(`/teacher/assignments/${that.currentAssignmentId}/submissions/${articleId}/recommend`, {
        _token: csrfToken
      })
        .then(res => {
          console.log('✅ 推荐API响应:', res);
          
          if (res.type === 'success') {
            Helpers.messageX(res.msg || action + '成功', '提示');
            
            // 关闭详情窗口
            that.windowSubmissionDetail.hide();
            
            // 刷新提交列表
            if (that.currentAssignmentId) {
              that.loadSubmittedAssignments(that.currentAssignmentId);
            }
          } else {
            Helpers.alertX(res.msg || action + '失败', '错误');
            // 恢复按钮
            if (btnRecommend) {
              btnRecommend.disabled = false;
              btnRecommend.innerHTML = `<span class="mdi mdi-star"></span> ${currentlyRecommended ? '取消推荐' : '推荐为范文'}`;
            }
          }
        })
        .catch(err => {
          console.error('❌ 推荐错误:', err);
          Helpers.alertX('操作失败: ' + err, action);
          // 恢复按钮
          if (btnRecommend) {
            btnRecommend.disabled = false;
            btnRecommend.innerHTML = `<span class="mdi mdi-star"></span> ${currentlyRecommended ? '取消推荐' : '推荐为范文'}`;
          }
        });
    },

    // 提交批改
    submitGrading(articleId, submissionData) {
      const that = this;
      
      const score = document.getElementById('gradeScore')?.value;
      const comment = document.getElementById('gradeComment')?.value;

      console.log('📝 提交批改，文章ID:', articleId, '分数:', score, '评语:', comment);

      // 验证
      if (!score || score < 0 || score > 100) {
        Helpers.alertX('请输入有效的分数 (0-100)', '批改验证');
        return;
      }

      // 获取 CSRF Token
      const csrfToken = document.querySelector('meta[name="X-CSRF-TOKEN"]')?.content 
                     || document.querySelector('meta[name="csrf-token"]')?.content 
                     || '';

      const requestData = {
        articleId: articleId,
        score: parseFloat(score),
        comment: comment || '',
        _token: csrfToken
      };

      console.log('📤 发送批改请求:', requestData);

      // 禁用按钮
      const btnSave = document.getElementById('btnSaveGrade');
      if (btnSave) {
        btnSave.disabled = true;
        btnSave.innerHTML = '<span class="mdi mdi-loading mdi-spin"></span> 保存中...';
      }

      // 发送请求（根据用户角色选择 API）
      const caps = permissionManager.getCapabilities();
      let apiPath = '/assistant/assignments/' + (that.currentAssignmentId || 0) + '/grade'; // 助教API
      
      if (caps.canCreateGuidedCategory) {
        // 教师可能也使用助教API，或者使用专门的教师批改API（如果后端有）
        apiPath = '/assistant/assignments/' + (that.currentAssignmentId || 0) + '/grade';
      }

      AjaxDHX.post(apiPath, requestData)
        .then(res => {
          console.log('✅ 批改API响应:', res);
          
          if (res.type === 'success') {
            Helpers.messageX('批改保存成功', '提示');
            
            // 关闭详情窗口
            that.windowSubmissionDetail.hide();
            
            // 刷新提交列表
            if (that.currentAssignmentId) {
              that.loadSubmittedAssignments(that.currentAssignmentId);
            }
          } else {
            Helpers.alertX(res.msg || '批改失败', '错误');
            // 恢复按钮
            if (btnSave) {
              btnSave.disabled = false;
              btnSave.innerHTML = '<span class="mdi mdi-check"></span> 保存批改';
            }
          }
        })
        .catch(err => {
          console.error('❌ 批改请求失败:', err);
          Helpers.alertX('批改失败: ' + err, '错误');
          // 恢复按钮
          if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<span class="mdi mdi-check"></span> 保存批改';
          }
        });
    },

    // --- helpers
    getAssignmentStatusColor(status) { switch (status) { case 'not_submitted': return '#ff9800'; case 'submitted': return '#2196f3'; case 'graded': return '#4caf50'; default: return '#9e9e9e'; } },
    getAssignmentStatusText(status) { switch (status) { case 'not_submitted': return '未提交'; case 'submitted': return '已提交'; case 'graded': return '已批改'; default: return '未知'; } },

    // 根据 action 和当前能力选择 API 路径（支持多角色数据合并）
    getApiPath(action, context = {}) {
      const caps = permissionManager.getCapabilities();
      
      // 收集所有可用的角色路径
      const availablePaths = [];
      
      if (caps && caps.canCreateGuidedCategory) {
        availablePaths.push('/teacher');
      }
      if (caps && caps.canAuditArticle) {
        availablePaths.push('/assistant');
      }
      if (caps && caps.isGuidedMember) {
        availablePaths.push('/student');
      }
      
      // 如果没有任何权限，使用默认学生路径
      if (availablePaths.length === 0) {
        availablePaths.push('/student');
      }
      
      switch (action) {
        case 'listCourses': 
          // 返回所有可用路径，让调用方决定如何处理
          return availablePaths.map(base => `${base}/courses`);
        case 'listAssignments': 
          // 作业查询仍然基于单个课程，所以使用优先级逻辑
          const primaryBase = availablePaths[0] || '/student';
          return `${primaryBase}/courses/${context.courseId || 0}/assignments`;
        default: 
          return availablePaths[0] || '/student';
      }
    },
    

    getSelectedIds_listCourses() { return Helpers.getSelectedIds_list(this.listCourses); },
  };
  return o;
}

export { LayoutCourses };
