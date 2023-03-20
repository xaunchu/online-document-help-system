import {
    Layout as LayoutDHX,
    List as ListDHX,
    Grid as GridDHX,
    Sidebar as SidebarDHX,
    Toolbar as ToolbarDHX,
    ajax as AjaxDHX,
    Pagination as PaginationDHX,
    DataCollection
} from "dhx-suite-package";

import { Helpers } from "../kinghelpers";
import { marked } from "marked";

marked.setOptions({
    renderer: new marked.Renderer(),
    highlight: function (code, lang) {
        const language = hljs.getLanguage(lang) ? lang : 'bash';
        return hljs.highlight(code, { language }).value;
    },
    langPrefix: 'hljs language-', // highlight.js css expects a top-level 'hljs' class.
    pedantic: false,
    gfm: true,
    breaks: true,
    smartLists: true,
    smartypants: true,
});

//测试数据，课程名称
var dataset = [
    {
        value: "操作系统",
        author: "老师",
    },
    {
        value: "数据结构",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
    {
        value: "计算机组成原理",
        author: "老师",
    },
];

//测试数据，作业列表
var dataset1 = [
    {
        value: "第一次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",

    },
    {
        value: "第二次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",
    },
    {
        value: "第三次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",
    },
    {
        value: "第四次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",
    },
];


var LayoutMyHomework = ({
    layoutMyHomework: null,
    listCourse: null,
    listMyHomework:null,

    paginationArticles: null,

    toolbarMyHomework: null,
    datalistCourse: new DataCollection(),
    datalistMyHomework:new DataCollection(),

    layoutMyHomeworkSubmit: null,
    layoutMyHomeworkResult: null,

    init() {
        this.layoutMyHomework = this.layoutMyHomework_create();
        this.layoutMyHomework_event();
        this.layoutMyHomework_reload();
        return this.layoutMyHomework;
    },
    reload() {
        this.listMyHomework_reload();
        this.listcontent_reload();
    },
    layoutMyHomework_create() {
        var mylayout = new LayoutDHX(null, {
            type:"line",
            cols: [
                {
                    header:"课程名称",
                    collapsable: true,
                    resizable: true,
                    width:"20%",
                    rows:[
                        {
                            id: "listCourse",
                           
                        },
                        {
                            id: "paginationArticles"
                        }
                    ]
                },
                {
                    header:"作业列表",
                    collapsable: true,
                    resizable: true,
                    id:"listMyHomework",
                    width:"20%"
                },
                {
                    id:"Homework",
                    width:"60%",
                    rows: [
                        {
                            id: "toolbarMyHomework",
                            height: "content",
                        },
                        {
                            header:"作业内容",
                            id: "HomeworkContent",
                            height: "content"
                        }
                    ]
                }
            ]
        })
        return mylayout;
    },
    layoutMyHomework_event() {

    },
    layoutMyHomework_reload() {
        //课程名称
        this.listCourse = this.listCourse_create();
        this.listCourse_event();
        this.listCourse_reload();
        this.layoutMyHomework
            .getCell("listCourse")
            .attach(this.listCourse);
        //作业列表
        this.listMyHomework = this.listMyHomework_create();
        this.listMyHomework_event();
        this.listMyHomework_reload();
        this.layoutMyHomework
            .getCell("listMyHomework")
            .attach(this.listMyHomework);
        //分页
        this.paginationArticles = this.paginationArticles_create();
        this.paginationArticles_event();
        this.paginationArticles_reload();
        this.layoutMyHomework
            .getCell("paginationArticles")
            .attach(this.paginationArticles);
        //toolbarMyHomework
        this.toolbarMyHomework = this.toolbarMyHomework_create();
        this.toolbarMyHomework_event()
        this.toolbarMyHomework_reload()
        this.layoutMyHomework
            .getCell("toolbarMyHomework")
            .attach(this.toolbarMyHomework)
    },
    listCourse_create() {
        var mylist =  new ListDHX(null, {
            data: this.datalistCourse,
            template: this.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylist;
    },
    listCourse_event() {
        
    },
    listCourse_reload() {
        this.datalistCourse.parse(dataset);
    },
    paginationArticles_create() {
        var mypagination = new PaginationDHX(null, {
            css: "dhx_widget--no-border_top",
            data: this.listCourse.data
        });
        mypagination.setPageSize(12)
        return mypagination;
    },
    paginationArticles_event() {

    },
    paginationArticles_reload() {

    },
    listMyHomework_create() {
        var mylistcontent =  new ListDHX(null, {
            data: this.datalistMyHomework,
            template: this.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylistcontent;
    },
    listMyHomework_event() {
        
    },
    listMyHomework_reload() {
        this.datalistMyHomework.parse(dataset1);
    },
    toolbarMyHomework_create() {
        var mytoolbar = new ToolbarDHX(null, {
            css: "dhx_widget--bg_white",
            data: [
                {
                    type: "spacer"
                },
                {
                    id: "new",
                    value: "新建",
                    type: "navItem",
                    icon: "dxi dxi-plus"
                },
                {
                    id: "edit",
                    value: "修改",
                    type: "navItem",
                    icon: "dxi dxi-pencil"
                },
                {
                    id: "save",
                    value: "保存",
                    type: "navItem",
                    icon: "dxi dxi-content-save"
                },
                {
                    id: "submit",
                    value: "提交",
                    type: "navItem",
                    icon: "dxi dxi-file-export"
                },
                {
                    type: "separator"
                },
                {
                    id: "delete",
                    value: "删除",
                    type: "navItem",
                    icon: "dxi dxi-delete"
                },
                {
                    id: "refresh",
                    value: "刷新",
                    type: "navItem",
                    icon: "dxi dxi-rotate-right"
                },
                {
                    id: "setTop",
                    value: "标记为完成",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-top"
                },
                {
                    id: "setNotTop",
                    value: "标记为未完成",
                    type: "navItem",
                    icon: "dxi dxi-format-vertical-align-bottom"
                },
                {
                    type: "spacer"
                },
            ]
        });
        mytoolbar.hide("memoid");
        mytoolbar.hide("setNotTop");
        return mytoolbar;
    },
    toolbarMyHomework_event() {

    },
    toolbarMyHomework_reload() {

    },
    layoutMyHomeworkSubmit_create() {
        var mylayout = new LayoutDHX(null, {
            rows: [
                {
                    id: "HomeworkInformation",
                },
                {
                    id: "HomeworkSubmit",
                },
                {
                    id: "HomeworkMemo",
                },
                {
                    id: "HomeworkSubmitToolbar",
                    height: "content"
                }
            ]
        })
        return mylayout;
    },
    layoutMyHomeworkSubmit_event() {

    },
    layoutMyHomeworkSubmit_reload() {

    },
    MyHomeworkGet() {
        AjaxDHX.get();
    },
    HomeworkInformationDisplay(item) {
        
        return item.value;
    }

})

var layoutMyHomework = LayoutMyHomework.init();

export {
    layoutMyHomework
}