import {
    Layout as LayoutDHX,
    List as ListDHX,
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

//测试数据
var dataset = [
    {
        value: "第一次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",

    },
    {
        value: "第一次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",
    },
    {
        value: "第一次作业",
        author: "老师",
        information: "本次作业对应1.1和1.2。请在作业本上书写，下周一(9月19日) 课前交给助教批改，批改过（订正）的作业拍照上传 (如果是多页的话，在word中编辑为一个文件，以pdf文件。）",
        deadline: "2023/2/16",
    },
];

var LayoutMyHomework = ({
    layoutMyHomework: null,
    listMyHomework: null,
    datalistMyHomework: new DataCollection(),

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
    },
    layoutMyHomework_create() {
        var mylayout = new LayoutDHX(null, {
            rows: [
                {
                    height: "10%",
                    id: "toolbar"
                },
                {
                    id: "listMyHomework"
                }
            ]
        })
        return mylayout;
    },
    layoutMyHomework_event() {

    },
    layoutMyHomework_reload() {
        this.listMyHomework = this.listMyHomework_create();
        this.listMyHomework_event();
        this.listMyHomework_reload();
        this.layoutMyHomework
            .getCell("listMyHomework")
            .attach(this.listMyHomework);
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