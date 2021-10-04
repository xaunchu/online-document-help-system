<template>
  <div style="display: flex; height: 100%">
    <div ref="refsidebarTopics"></div>
    <div style="height: 100%; width: 100%" ref="reflayoutF"></div>
  </div>
</template>

<script>
import { Layout as LayoutDHX } from "dhx-suite";
import { Sidebar as SidebarDHX } from "dhx-suite";
import { Toolbar as ToolbarDHX } from "dhx-suite";
import { List as ListDHX } from "dhx-suite";
function templateQuestions(item) {
  var tips =
    "作者:" +
    item.author +
    ", 最初创建:" +
    item.createdate +
    " " +
    item.createtime +
    ", 最后修改:" +
    item.modifydate +
    " " +
    item.modifytime;
  var template = '<div class="list_item">';
  template =
    template +
    '<strong title="' +
    tips +
    '">[' +
    item.modifydate +
    "] &nbsp;" +
    item.title +
    "</strong>";
  template = template + "</div>";
  return template;
}
var that;
export default {
  name: "layoutF",
  data: () => ({
    layoutF: null,
    sidebarTopics: null,
    toolbarQuestions: null,
    listQuestions: null,
    htmlDetail: null,
  }),
  mounted() {
    that = this;
    this.layoutF = new LayoutDHX(this.$refs.reflayoutF, {
      type: "wide",
      cols: [
        // {id:"topics",header:'主题'},
        {
          id: "questions",
          header: "问题",
          width: "40%",
          collapsable: true,
          resizable: true,
          rows: [
            { id: "questiontool", height: "content" },
            { id: "questionlist" },
          ],
        },
        { id: "detail", header: "内容", collapsable: false },
      ],
    });
    this.sidebarTopics = new SidebarDHX(this.$refs.refsidebarTopics, {
      css: "dhx_widget--border_right",
      collapsed: true,
    });
    this.sidebarTopics.data.load("/docs/topics.json");
    this.sidebarTopics.data.events.on("Load", function () {
      this.select("compound");
      that.reloadQuestions();
    });
    this.sidebarTopics.events.on("click", function (id) {
      switch (id) {
        case "toggle":
          var toggleItem = this.data.getItem("toggle");
          this.toggle();
          toggleItem.icon = this.config.collapsed
            ? "iconfont icon-zhankai"
            : "iconfont icon-shousuo";
          break;
        default:
          this.select(id);
          that.reloadQuestions();
      }
    });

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
    this.layoutF.getCell("questiontool").attach(this.toolbarQuestions);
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
    this.listQuestions = new ListDHX(null, {
      css: "dhx_widget--bordered",
      template: templateQuestions,
    });
    this.listQuestions.data.events.on("Load", function () {
      var focusedId = this.getId(0);
      that.listQuestions.setFocus(focusedId);
      that.reloadDetail();
    });
    this.listQuestions.events.on("click", function (id) {
      that.listQuestions.setFocus(id);
      that.reloadDetail();
    });
    this.layoutF.getCell("questionlist").attach(this.listQuestions);
  },
  methods: {
    reloadQuestions: function () {
      var selectedTopic = this.getSelectedTopic();
      var url = "/docs/" + selectedTopic[0] + "/list.json";
      this.listQuestions.data.removeAll();
      this.listQuestions.data.load(url);
      this.toolbarQuestions.setState({search:""});
    },
    reloadDetail: function () {
      var selectedTopic = this.getSelectedTopic();
      var selectedQuestion = this.getSelectedQuestion();
      var urlHTML =
        "<iframe style='height:100%; width:100%; border:0px;' src='/docs/" +
        selectedTopic[0] +
        "/" +
        selectedQuestion +
        "/' />";
      that.layoutF.getCell("detail").attachHTML(urlHTML);
    },
    getSelectedTopic: function () {
      return this.sidebarTopics.getSelected();
    },
    getSelectedQuestion: function () {
      return this.listQuestions.getFocus();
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
/* @import "./index.css"; */
</style>
