<template>
  <div style="display: flex; height: 100%">
    <!-- <div ref="refsidebarTopics"></div> -->
    <div style="height: 100%; width: 100%" ref="reflayoutF"></div>
    <!-- <div id="tabbar" style="height: 400px; width: 800px; margin: 0 auto; padding-top: 20px;"></div> -->
  </div>
</template>

<script>
import { Tabbar as TabbarDHX} from "dhx-suite";
import { Layout as LayoutDHX } from "dhx-suite";
import { Sidebar as SidebarDHX } from "dhx-suite";
import { Toolbar as ToolbarDHX } from "dhx-suite";
import { List as ListDHX } from "dhx-suite";
import { Tree as TreeDHX } from "dhx-suite";
import { Form as FormDHX } from "dhx-suite";
import { Window as WindowDHX } from "dhx-suite";
import { Combobox as ComboboxDHX } from "dhx-suite";
import { Menu as MenuDHX } from "dhx-suite";
import { Ribbon as RibbonDHX } from "dhx-suite";
import layout_forum from "./forum.vue";

function templateQuestions(item) {
  var tips = "作者:" + item.author + ", 最初创建:" + item.createdate +
    " " + item.createtime + ", 最后修改:" + item.modifydate + " " + item.modifytime;
  var template = '<div class="list_item">';
  template = template + '<strong title="' + tips + '">' + item.title + "</strong>";
  template = template + "</div>";
  return template;
}
function getDate() {
    //const resultArea = document.querySelector("#result_input");
    const formatValue = formatSelect.value;
    calendar.config.dateFormat = formatValue;
    resultArea.value = calendar.getValue();
}
var that;
var docsFile = "./docs-copy/"
export default {
  name: "layoutF",
  components: {
      layout_forum
  },
  data: () => ({
    layoutF: null,
    sidebarTopics: null,
    toolbarQuestions: null,
    listQuestions: null,
    htmlDetail: null,
    tabbarDetail: null
  }),
  mounted() {
    that = this;
    // main layout
    this.layoutF = new LayoutDHX(this.$refs.reflayoutF, {
      type: "line",
      rows:[
        {
          id: "main_layout",
        },
      ]
    });
    // 查看
    if(true){
      // layout
      if(true){
        this.layout_lookup = new LayoutDHX(null, {
          type: "line",
          cols:[
            {
              id: "lookup_question",
              resizable: true,
              width: "300",
              rows:[
                {
                  id: "lookup_questiontitle",
                  height: "content",
                },
                {
                  id: "lookup_questionlist",
                }
              ]
            },
            {
              id: "lookup_body",
              rows: [
                {
                  id: "lookup_description",
                  height: "50",
                },
                {
                  id: "lookup_content",
                  cols: [
                    {id: "lookup_html"},
                    {id: "lookup_righttool", width:"content"}
                  ]
                }
              ]
            }
          ]
        });
      }
      
      // sidebar-right
      if(true){
        this.sidebarTools = new SidebarDHX(null, {
          css: "dhx_widget--border_right",
          collapsed: true,
        });
        this.sidebarTools.data.load("/widget/lookup_right_tool.json");
        this.sidebarTools.events.on("click", function (id) {
          switch (id) {
            case "article_site":
              this.popup = new PopupDHX({
                css: "dhx_widget--bordered",
              });
              this.popup.attachHTML("<div style='padding: 16px; text-align: center'>Hi there, <br/> welcome to DHTMLX-vue popup sample</div>");
              that.popupShow()
            default:
              this.select(id);
              that.reloadQuestions();
          }
        });
        this.layout_lookup.getCell("lookup_righttool").attach(this.sidebarTools);
      }
      
      // toolbar
      if(true){
        this.toolbarQuestions = new ToolbarDHX(null, {
        css: "dhx_widget--bordered",
        data: [
            {
              id:"search",
              type: "input",
              icon: " iconfont icon-sousuo", 
              placeholder:"请输入关键字",
              // value: "",
              tooltip: "通过关键字筛选"
            },
            {
              id:"clear",
              icon: "iconfont icon-qingkong",          
              value:"清除"
            }
          ],
        });
        this.toolbarQuestions.events.on("inputChange",function(id,newvalue){
          if(id=="search"){
            that.listQuestions.data.filter(function(item){
              return item.title.includes(newvalue);
            });
          }else{
            that.listQuestions.data.filter();
          }
        });
        this.toolbarQuestions.events.on("click",function(id){
          if(id=="clear"){
            this.setState({search:""});
            that.reloadQuestions();
          }
        });
        this.layout_lookup.getCell("lookup_questiontitle").attach(this.toolbarQuestions);
      }
      
      // list
      if(true){
        function listTemplate(item) {
          let template = "<div class='list_item'>";
          template += "<div class='item_name'>" + item.value;

          template += "<span class='item_author'> by "
          template += item.authors.filter(function (item) {
              return item
          }).join(", ");
          template += "</span>";
          template += "</div>";

          template += "<div class='item_categories'>" + item.categories.join(", ") + "</div>";
          template += "</div>";
          return template;
        }
        
        this.listQuestions = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.listQuestions.data.load(docsFile + 'list.json');
        
        this.listQuestions.events.on("click", function (id) {
          that.listQuestions.setFocus(id);
          that.reloadDetail(id);
        });
        this.layout_lookup.getCell("lookup_questionlist").attach(this.listQuestions);
      }
    }

    // 类别
    if(true){
      // layout
      if(true){
        this.layout_category = new LayoutDHX(null, {
          type: "line",
          cols:[
            {
              id: "category_question",
              resizable: true,
              width: "300",
              rows:[
                {
                  id: "category_title",
                  height: "content",
                },
                {
                  id: "category_list",
                },
                {
                  id: "category_navigator",
                }
              ]
            },
            {
              id: "category_body",
              rows: [
                {
                  id: "category_content",
                  header: "文档列表",
                  cols: [
                    {id: "category_html"},
                  ]
                }
              ]
            }
          ]
        });
      }
            
      // toolbar
      if(true){
        this.toolbarCategories = new ToolbarDHX(null, {
        css: "dhx_widget--bordered",
        data: [
            {
              id:"category_search",
              type: "input",
              icon: " iconfont icon-sousuo", 
              placeholder:"请输入关键字",
              // value: "",
              tooltip: "通过关键字筛选"
            },
            {
              id:"category_clear",
              icon: "iconfont icon-qingkong",          
              value:"清除"
            }
          ],
        });
        this.layout_category.getCell("category_title").attach(this.toolbarCategories);
        this.toolbarCategories.events.on("inputChange",function(id,newvalue){
          if(id=="category_search"){
            that.listCategories.data.filter(function(item){
              return item.title.includes(newvalue);
            });
          }else{
            that.listCategories.data.filter();
          }
        });
        this.toolbarCategories.events.on("click",function(id){
          if(id=="category_clear"){
            this.setState({search:""});
            that.reloadQuestions();
          }
        });
        this.layout_category.getCell("category_title").attach(this.toolbarCategories);
      }
      
      // tree
      if(true){
        const dataset = [];
        for (let i = 0; i < 100; i++) {
          const obj = { value: "Folder " + (i + 1), items: [] };
          for (let j = 0; j < 4; j++) {
            obj.items.push({
                value: "Item " + (j + 1)
            });
          }
          dataset.push(obj);
        }
        this.categoryTree = new TreeDHX(null, {
          css: "dhx_widget--bordered dhx_widget--no-border_bottom",
          keyNavigation: true
        });
        this.categoryTree.data.parse(dataset)
        this.layout_category.getCell("category_list").attach(this.categoryTree);
      }

      // list
      if(false){
        this.listCategories = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions,
        });
        this.listCategories.data.events.on("Load", function () {
          var focusedId = this.getId(0);
          that.listCategories.setFocus(focusedId);
          that.reloadDetail();
        });
        this.listCategories.events.on("click", function (id) {
          that.listCategories.setFocus(id);
          that.reloadDetail();
        });
        this.layout_category.getCell("category_list").attach(this.listCategories);
      }
      
      // document list
      if(true){
        function listTemplate(item) {
          let template = "<div class='list_item'>";
          template += "<div class='item_name'>" + item.value;

          template += "<span class='item_author'> by "
          template += item.authors.filter(function (item) {
              return item
          }).join(", ");
          template += item.publishedDate ? ", " + new Date(item.publishedDate.$date).getFullYear() : "";
          template += "</span>";
          template += "</div>";

          template += "<div class='item_categories'>" + item.categories.join(", ") + "</div>";
          template += "</div>";
          return template;
        }
        this.categoryList = new ListDHX(null, {
          template: listTemplate,
          itemHeight: 52,
          height: "100%",
          dragMode: "both",
          scrollView: false
        });
        this.categoryList.data.load('https://snippet.dhtmlx.com/codebase/data/list/01/dataset.json');
        this.layout_category.getCell('category_html').attach(this.categoryList);
      }
    }
    
    // 排行榜
    if(true){
      // layout
      if(true){
        this.layout_rank = new LayoutDHX(null, {
          type: "space",
          cols:[
            {
              header: "综合",
              id: "rank_full",
              height: "content",
            },
            {
              header: "引用量",
              id: "rank_cite",
            },
            {
              header: "评论量",
              id: "rank_comment",
            },
            {
              header: "点赞量",
              id: "rank_like",
            }
          ]
        });
        this.list_rank_full = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_full.data.load(docsFile + 'list.json');
        
        this.list_rank_full.events.on("click", function (id) {
          that.list_rank_full.setFocus(id);
        });
        
        this.list_rank_cite = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_cite.data.load(docsFile + 'list.json');

        this.list_rank_comment = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_comment.data.load(docsFile + 'list.json');

        this.list_rank_like = new ListDHX(null, {
          css: "dhx_widget--bordered",
          template: templateQuestions
        });
        this.list_rank_like.data.load(docsFile + 'list.json');

        this.layout_rank.getCell("rank_full").attach(this.list_rank_full);
        this.layout_rank.getCell("rank_cite").attach(this.list_rank_cite);
        this.layout_rank.getCell("rank_comment").attach(this.list_rank_comment);
        this.layout_rank.getCell("rank_like").attach(this.list_rank_like);
      }
    }

    
    // 我的
    if(true){
      this.layout_mine = new LayoutDHX(null, {
        type: "wide",
        rows:[
          {
            id: "titlemenubar",
            hearder:"个人空间",
            width: "100%",
            height:"content"
          },
          {
            id:"belowtitle",
            cols:[
              {
                id:"sidebarr",
                width: "content" ,
              },
              {
                rows:[
                {
                  id: "menuu",
                  type: "none",
                  hearder:"个人空间菜单",
                  width: "100%",
                  height:"content",
                },
                {
                  cols: [
                  {
                    id: "mydata",
                    type: "none",
                    header: "数据统计",
                    height:"content",
                    width: "51.7%",
                    collapsable: true,
                    resizable: true,
                  },
                  { 
                    id: "quickadd",
                    header: "快速添加",
                    // type: "none", 
                    collapsable: false ,
                    rows:[
                      {
                        id: "ribbonbar", 
                        height:"content",
                        width: "content",
                      },
                      {
                        id: "addcontext", 
                        height:"content",
                        width: "100%",           
                        html:
                          "<textarea rows='12' cols='48' style='font-size: 15px; line-height: 1.6; padding-left: 20px; padding-right: 20px'>记录你的想法……</textarea>"          
                      }
                    ]
                  }]
                }]
              }]
          }]
      });

      this.titlemenu = new MenuDHX(this.$refs.menu, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        data: this.data,
      });
      this.titlemenu.data.load("/assets/mine/titlemenu.json");
      this.layout_mine.getCell("titlemenubar").attach(this.titlemenu);

      this.toolbar = new ToolbarDHX(this.$refs.toolbar, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
        navigationType: "pointer",
        data: this.data,
      });
      this.toolbar.data.load("/assets/mine/menubar.json");
      this.layout_mine.getCell("menuu").attach(this.toolbar); 

      this.sidebarTopics = new SidebarDHX(this.$refs.refsidebarTopics, {
        css: "dhx_widget--border_right",
        collapsed: false,
      });

      this.sidebarTopics.data.load("/assets/mine/personalpagetopics.json");
      this.sidebarTopics.data.events.on("Load", function () {
        this.select("personalhomepage");
        //that.reloadQuestions();
      });

      this.sidebarTopics.events.on("click", function (id) {
        switch (id) {
          case "toggle":
            var toggleItem = this.data.getItem("toggle");
            this.toggle();
            toggleItem.icon = this.config.collapsed
              ? "iconfont icon-weibiaoti534"
              : "iconfont icon-weibiaoti535";
            break;
          case "submit":
            that.submit_window.show()
          default:
            this.select(id);
            //that.reloadQuestions();
        }
      });
      this.layout_mine.getCell("sidebarr").attach(this.sidebarTopics);
      
      this.tabbar = new TabbarDHX(this.$refs.tabbar, {
        mode: "top",
        css: "dhx_widget--bordered dhx_widget--bg_white",
        views: [
          {
            id: "datachart",
            tab: "统计图",
            html:
              "<div id='chartcontainer' style='height: 100%' ><iframe align = 'center' width = '100%' height = '100%' src = '/assets/mine/echarts/personaldata.html'></iframe></div> "  
          },
          {
            id: "thumb",
            tab: "获赞",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>点赞量：9999</strong> <br>点赞量最高的文章：《XXXX》<br>点赞量最高的文集：《XXXX》<br>点赞量最高的体系：《XXXX》 </p></div>",
          },
          {
            id: "comment",
            tab: "评论",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>评论量：9999</strong> <br>评论量最高的文章：《XXXX》<br>评论量最高的文集：《XXXX》<br>评论量最高的体系：《XXXX》 </p></div>",
          },
          {
            id: "collect",
            tab: "收藏",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>收藏量：9999</strong> <br>收藏量最高的文章：《XXXX》<br>收藏量最高的文集：《XXXX》<br>收藏量最高的体系：《XXXX》 </p></div>",
          },
          {
            id: "use",
            tab: "引用",
            html:
              "<div><p style='font-size: 18px; line-height: 1.6; padding-left: 20px; padding-right: 20px'><strong>引用量：9999</strong> <br>引用量最高的文章：《XXXX》<br>引用量最高的文集：《XXXX》<br>引用量最高的体系：《XXXX》</p></div>",
          },
        ],
      });
      this.layout_mine.getCell("mydata").attach(this.tabbar);
      this.ribbon = new RibbonDHX(this.$refs.ribbon, {
        css: "dhx_widget--bordered dhx_widget--bg_white",
      });
      this.ribbon.data.load("/assets/mine/ribbonBar.json");
      this.layout_mine.getCell("ribbonbar").attach(this.ribbon);

      // submit form
      if(true){
        this.submit_window = new WindowDHX({
          width: 900,
          height: 700,
          title: "提交文档",
          id: "submit_window",
          closable: true,
        });
        this.layout_submit = new LayoutDHX(this.$refs.reflayoutF, {
          type: "none",
          cols: [
            {
              id: "submit_form_window",
              width: "275",
              header: "文档信息",
              collapsable: true,
              resizable: true,
              rows: [
                { id: "category", height: "content" },
                { id: "name" },
              ],
            },
            {
              id: "submit_form_window_content",
              header: "文档内容在线查看/编辑",
              collapsable: true,
              resizable: true
            },
          ],
        });
        // this.combobox = new ComboboxDHX(this.$refs.combobox, {
        //   css: "dhx_widget--bordered dhx_widget--bg_white",
        //   placeholder: "Click to choose",
        //   label: "分类",
        //   icon: "dxi-magnify",
        //   required: true,
        // });
        // this.combobox.data.load("/docs/topics.json");
        // this.layout_submit.getCell("category").attach(this.combobox);
        this.submitForm = new FormDHX(null, {
          css: "dhx_widget--bordered dhx_widget--bg_white",
          width: "100%",
          template: getDate,
          rows: [
            {
              type: "input",
              label: "作者姓名",
              icon: "dxi-magnify",
              placeholder: "John Doe",
              required: true,
              name: "name",
            },
            {
              type: "select",
              name: "category",
              icon: "dxi-magnify",
              label: "分类",
              required: true,
              options: [
                {value: "null", content: "一般问题"},
                {value: "null", content: "Composer"},
                {value: "null", content: "XAMPP"},
                {value: "null", content: "Laravel"},
                {value: "null", content: "NodeJs"},
                {value: "null", content: "Vue框架"},
                {value: "null", content: "ElementUI"},
                {value: "null", content: "DHTMLX"},
                {value: "null", content: "Git"},
              ]
            },
            {
              type: "datepicker",
              label: "日期",
              required: true,
              name: "date",
            },
            /*{
              align: "center",
              id: "result_input",
              cols: [
                    {
                      type: "button",
                      text: "当前时间",
                      size: "medium",
                      view: "flat",
                      submit: true,
                      color: "primary",
                    }
            ]
            },*/
            {
              type: "simpleVault",
              required: true,
              label: "上传文件",
              name: "simplevault",
            },
            {
              align: "center",
              cols: [
                {
                  type: "button",
                  text: "提交",
                  size: "medium",
                  view: "flat",
                  submit: true,
                  color: "primary",
                }
              ]
            },
          ],
        });
        this.submitForm.events.on("change", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "change", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("click", id => {
          const keyId = Math.random();
          this.events = [{ keyId, name: "buttonClick", value: id }].concat(this.events);
        });
        this.submitForm.events.on("beforeHide", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "beforeHide", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("afterHide", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "afterHide", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("beforeShow", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "beforeShow", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("afterShow", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "afterShow", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("beforeValidate", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "beforeValidate", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("afterValidate", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "afterValidate", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("beforeChangeProperties", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "beforeChangeProperties", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("afterChangeProperties", (name, value) => {
          const info = { name, value };
          const keyId = Math.random();
          this.events = [{ keyId, name: "afterChangeProperties", value: JSON.stringify(info) }].concat(this.events);
        });
        this.submitForm.events.on("afterSend", () => {
          const keyId = Math.random();
          this.events = [{ keyId, name: "afterSend", value: "" }].concat(this.events);
        });
        this.submitForm.events.on("beforeSend", () => {
          const keyId = Math.random();
          this.events = [{ keyId, name: "beforeSend", value: "" }].concat(this.events);
        });
        this.submitForm.events.on("blur", (name, value) => {
          const info = JSON.stringify({ value, name });
          const keyId = Math.random();
          this.events = [{ keyId, name: "blur", value: info }].concat(this.events);
        });
        this.submitForm.events.on("focus", (name, value) => {
          const info = JSON.stringify({ value, name });
          const keyId = Math.random();
          this.events = [{ keyId, name: "focus", value: info }].concat(this.events);
        });
        this.submitForm.events.on("keydown", (event, id) => {
          const value = JSON.stringify({event, id});
          const keyId = Math.random();
          this.events = [{ keyId, name: "keydown", value }].concat(this.events);
        });
        this.layout_submit.getCell("name").attach(this.submitForm);
      }
      that.submit_window.attach(that.layout_submit)
    }
    
    
    // 论坛
    // <forum></forum>
    // if(true){
    //   // layout
    //   if(true){
    //     this.layout_forum = new LayoutDHX(null, {
    //       type: "space",
    //       cols: [
    //           {
    //             header: "分区",
    //             id: "forum_zone",
    //             width: "200",
    //             height: "content",
    //           },
    //           {
    //             header: "热帖",
    //             id: "forum_hot"
    //           }
    //         ]
    //     })
    //   }
      
    // }
    // tabbar
    // <Forum/>
    if(true){
      this.tabbarDetail = new TabbarDHX(null, {
        // css: "dhx_widget--bordered",
        mode: "top",
        css: "dhx_widget--bordered",
        views: [
            // { id:"home_title", tab: "    文档系统    "},
            { id:"home_lookup", tab: "查看" },
            { id:"home_category", tab: "类别" },
            { id:"home_rank", tab: "排行榜" },
            { id:"home_mine", tab: "我的" },
            { id:"home_forum", tab: "论坛" },
          ]
      });
      this.tabbarDetail.getCell("home_lookup").attach(this.layout_lookup); 
      this.tabbarDetail.getCell("home_category").attach(this.layout_category); 
      this.tabbarDetail.getCell("home_rank").attach(this.layout_rank);
      this.tabbarDetail.getCell("home_mine").attach(this.layout_mine);
      this.tabbarDetail.getCell("home_forum").attach(this.layout_forum);
    }
    this.layoutF.getCell("main_layout").attach(this.tabbarDetail);
  },
  methods: {
    reloadQuestions: function () {
      var url = docsFile + "list.json";
      this.listQuestions.data.removeAll();
      this.listQuestions.data.load(url);
      this.toolbarQuestions.setState({search:""});
    },
    reloadDetail: function (id) {
      // var selectedTopic = this.getSelectedTopic();
      var selectedQuestion = this.getSelectedQuestion();
      var urlHTML =
        "<iframe style='height:100%; width:100%; border:0px;' src='" + docsFile + selectedQuestion + "/' />";
      this.layout_lookup.getCell("lookup_html").attachHTML(urlHTML);
      var desHTML =
        "<div>" + selectedQuestion + " 这里应该是相关信息，有数据库了再写</div>";
      this.layout_lookup.getCell("lookup_description").attachHTML(desHTML);
    },
    // getSelectedTopic: function () {
    //   return this.sidebarTopics.getSelected();
    // },
    getSelectedQuestion: function () {
      return this.listQuestions.getFocus();
    },
    popupShow: function() {
      this.popup.show(null, {
        mode: "left",
        indent: 50,
      });
    },
  },
  beforeDestroy() {
    // if (this.formTest) {
    //   this.formTest.destructor();
    // }
  },
};
</script>

<style>
@import "@mdi/font/css/materialdesignicons.min.css";
/* @import "iconfont-tools/asset/font_hiytajitqeu/iconfont.css"; */
@import "dhx-suite/codebase/suite.min.css";
@import "//at.alicdn.com/t/font_2848480_ex931iphuf.css";
@import "//at.alicdn.com/t/font_2948614_f9gzqmyh5tm.css"; /*我*/
@import "//at.alicdn.com/t/font_2946485_pkq3frzhq9r.css";
/* @import "./index.css"; */
</style>
