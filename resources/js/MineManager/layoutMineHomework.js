import {
    Layout as LayoutDHX,
    List as ListDHX,
    Sidebar as SidebarDHX,
    ajax as AjaxDHX,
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
    listMyHomework: null,
    listcontent:null,
    sidebarHomework: null,

    datalistMyHomework: new DataCollection(),
    datalistcontent:new DataCollection(),

    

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
                    width:"20%",
                    id: "listMyHomework",
                    rows: [
                        {
                            id: "ToolbarMyCourse"
                        },
                        {
                            id: "MyCourse"
                        },
                    ]
                },
                {
                    cols:[
                        {
                            header:"作业列表",
                            id:"listcontent",
                            width:"30%"
                        },
                        {
                            header:"作业内容",
                            id:"gridArticles",
                            width:"55%"
                        },
                        {
                            header:"提交选项",
                            id: "sidebarHomework",
                            width:"content",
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
        this.listMyHomework = this.listMyHomework_create();
        this.listMyHomework_event();
        this.listMyHomework_reload();
        this.layoutMyHomework
            .getCell("listMyHomework")
            .attach(this.listMyHomework);
        //作业列表
        this.listcontent = this.listcontent_create();
        this.listcontent_event();
        this.listcontent_reload();
        this.layoutMyHomework
            .getCell("listcontent")
            .attach(this.listcontent);
        //sidebar
        this.sidebarHomework = this.sidebarHomework_create()
        this.sidebarHomework_event()
        this.sidebarHomework_reload()
        this.layoutMyHomework
            .getCell("sidebarHomework")
            .attach(this.sidebarHomework);
    },
    listMyHomework_create() {
        var mylist =  new ListDHX(null, {
            data: this.datalistMyHomework,
            template: this.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylist;
    },
    listMyHomework_event() {
        
    },
    listMyHomework_reload() {
        this.datalistMyHomework.parse(dataset);
    },
    listcontent_create() {
        var mylistcontent =  new ListDHX(null, {
            data: this.datalistcontent,
            template: this.HomeworkInformationDisplay,
            htmlEnable: true,
            multiselection: "ctrlClick",
            virtual: true,
        })
        return mylistcontent;
    },
    listcontent_event() {
        
    },
    listcontent_reload() {
        this.datalistcontent.parse(dataset1);
    },
    sidebarHomework_create() {
        var mysidebar = new SidebarDHX(null, {
            collapsed: true,
            data: [
                {
                    id: "creating",
                    value: "新建",
                    icon: "dxi dxi-plus"
                },
                {
                    id: "submiting",
                    value: "提交",
                    icon: "dxi dxi-check"
                },
                {
                    id: "reediting",
                    value: "修改",
                    icon: "dxi dxi-file-excel"
                },
                {
                    id: "withdraw",
                    value: "撤回",
                    icon: "dxi dxi-redo",
                },
            ]
        });
        return mysidebar;
    },
    sidebarHomework_event() {
       
    },
    sidebarHomework_reload() {
       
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