/* 我的文集 */
import { awaitRedraw, DataCollection, Layout as LayoutDHX, TreeCollection } from "dhx-suite-package";
import { Tabbar as TabbarDHX} from "dhx-suite-package";
import { Sidebar as SidebarDHX } from "dhx-suite-package";
import { Toolbar as ToolbarDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Grid as GridDHX } from "dhx-suite-package";
import { Tree as TreeDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import { Window as WindowDHX } from "dhx-suite-package";
import { Combobox as ComboboxDHX } from "dhx-suite-package";
import { Menu as MenuDHX } from "dhx-suite-package";
import { Ribbon as RibbonDHX } from "dhx-suite-package";
import { TreeGrid as TreeGridDHX } from "dhx-suite-package";
import { Pagination as PaginationDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    confirm as ConfirmDHX,
    message as MessageDHX,
    tooltip as TooltipDHX,
    ajax as AjaxDHX,
    awaitRedraw as AwaitRedrawDHX,
} from "dhx-suite-package";
import { scrollViewConfig } from "dhx-suite-package";
// scrollViewConfig.enable = false;
// scrollViewConfig.autoHide = false;
import EditorJS from '@editorjs/editorjs';
import { takeRight } from "lodash";
import { marked } from 'marked';
import Clipboard from 'clipboard';


function template(item) {
    let template = "<div class='list_item'>";
        template += "<div class='item_name'>" + item.title; +"</div>";
        template += "</div>";
    return template;
};

var LayoutMinesubmit = ({
    layoutMinesubmit: null,
    editorForm: null,
    fileForm: null,
    submitForm: null,

    init(){
        this.layoutMinesubmit = this.layoutMinesubmit_create()
        // editorForm
        this.editorForm = this.editorForm_create()
        this.editorForm_event()
        this.layoutMinesubmit.getCell("editorForm").attach(this.editorForm)
        // fileForm
        this.fileForm = this.fileForm_create()
        this.fileForm_event()
        this.layoutMinesubmit.getCell("fileForm").attach(this.fileForm)
        // listFiles
        this.listFiles = this.listFiles_create()
        this.listFiles_event()
        this.layoutMinesubmit.getCell("submitFiles").attach(this.listFiles)
        // submitForm
        this.submitForm = this.submitForm_create();
        this.submitForm_event();
        this.layoutMinesubmit.getCell("submitForm").attach(this.submitForm)
        return this.layoutMinesubmit;
    },
    layoutMinesubmit_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            cols: [
                {
                    width: "50%",
                    type: "line",
                    resizable: true,
                    rows: [
                        {   
                            id: "editorForm",
                            header: "在线编辑",
                            resizable: true,
                        },
                        {
                            type: "none",
                            header: "附件",
                            height: "content",
                            resizable: true,
                            collapsable: true,
                            align: "end",
                            cols: [
                                {
                                    id: "fileForm",
                                    width: "275",
                                    height: "175"
                                },
                                {
                                    id: "submitFiles"
                                }
                            ]
                        },
                    ],
                },
                {
                    resizable: true,
                    rows:[
                        {
                            padding: 10,
                            id: "preview",
                            header: "预览",
                            css: "dhx_widget--border",
                        },
                        {
                            id: "submitForm",
                            align: "end",
                            height: "content",
                        }
                    ]
                    
                },
            ],
        });
        return mylayout;
    },
    editorForm_create(){
        var myform = new FormDHX(null, {
            css: "dhx_widget--bg_white",
            width: "100%",
            height: "100%",
            padding: "0px",
            rows: [
                {
                    name: "textarea",
                    type: "textarea",
                    placeholder: "在此开始...",
                    width: "100%",
                    height: "100%",
                }
            ]
        })
        return myform;
    },
    editorForm_event(){
        var that = this;
        var myevents = this.editorForm.getItem("textarea").events;
        myevents.on("input", function(value){
            console.log(value);
            console.log(value.charAt(value.length-1));
            that.editorForm.getItem("textarea").focus()
            awaitRedraw().then(function(){
                that.editorForm.getItem("textarea").focus()
                that.layoutMinesubmit.getCell("preview").attachHTML("<div class='lookup'>" + marked.parse(value) + "</div>")
                that.editorForm.getItem("textarea").focus()
            })
            // if(value.charAt(value.length-1)!=" "){
                // that.layoutMinesubmit.getCell("preview").attachHTML("<div class='lookup'>" + marked.parse(value) + "</div>")
            // }
            // setTimeout(() => {
            // }, 10)
        })
        // myevents.on("change", function(value){
        //     that.layoutMinesubmit.getCell("preview").attachHTML("<div class='lookup'>" + marked.parse(value) + "</div>")
        // })
    },
    fileForm_create() {
        var myform = new FormDHX(null, {
            css: "dhx_widget--bordered dhx_widget--bg_white",
            width: "100%",
            template: function getDate() {
                const formatValue = formatSelect.value;
                calendar.config.dateFormat = formatValue;
                resultArea.value = calendar.getValue();
            },
            rows: [
                {
                    name: "simplevault",
                    type: "simpleVault",
                    label: "上传文件",
                    helpMessage: "上传图片或视频，单击以复制链接，把它粘贴在需要显示的位置即可",
                    target: "/uploadMedia"
                },
            ],
        });
        return myform;
    },
    fileForm_event() {
        var that = this;
        var myevents = this.fileForm.getItem("simplevault").events;
        myevents.on("change", function(files, value) {
            var datalistFiles = [];
            for(let i=0; i<files.length; ++i){
                var file = files[i];
                var id = file["id"];
                var title = file["file"]["name"];
                var array = new Array();
                array["id"] = id;
                array["title"] = title;
                datalistFiles.push(array)
            }
            that.listFiles.data.parse(datalistFiles)
        });
        myevents.on("beforeUploadFile", function(files, value) {
            console.log("beforeUploadFile", files, value);
        });
        myevents.on("uploadComplete", function(files, value) {
            console.log("uploadComplete", files, value);
        });
    },
    submitForm_create(){
        var myform = new FormDHX(null, {
            height: 50,
            cols: [{
                id:"search",
                type: "input",
                width: "50%",
                placeholder:"类别",
            },
            {
                type:"spacer",
            },
            {
                id:"buttonSubmit",
                type: "button",
                value: "提交"
            }]
        })
        return myform;
    },
    submitForm_event(){
        var that = this;
        var myevents = this.submitForm.getItem("buttonSubmit").events;
        myevents.on("click", function(id){
            var category = that.submitForm.getItem("search").getValue()
            var content = that.editorForm.getItem("textarea").getValue()
            AjaxDHX.post("/mine/articleSubmit", {
                content: content,
                category: category,
                _token: that.getCSRF(),
            }).then(function(res){
                switch (res.msgid) {
                    case 100: // 验证器未通过
                        var field;
                        for (field in res.errs) {
                            AlertDHX({
                                header: field,
                                text: res.errs[field].join(""),
                                buttons: ["关闭"],
                            });
                        }
                        break;
                    case 201: // 正常获取数据
                        console.log(res.data["article"]["createtime"])
                        console.log(res.data["article"]["id"])
                        that.fileForm.getItem("simplevault").send({
                            _token: that.getCSRF(),
                            createtime: res.data["article"]["createtime"],
                            articleid: res.data["article"]["id"]
                        });
                        AlertDHX({
                            header: res.msg,
                            text: (res.msgid==201)? "文章已提交成功，注意之后不要再重复提交，若需要修改请在“我的文章”标签页中修改": "文章提交失败，请稍后再试",
                            buttons: ["确认"],
                            buttonsAlignment: "right"
                        })
                        break;
                }
            }).catch(function (err) {
                console.log(err);
            });
        })
    },
    listFiles_create(){
        var mylist = new ListDHX(null, {
            css: "dhx_widget--bordered",
            dragMode: true,
            template: template,
        })
        mylist.scrollView.config.enable = true;
        mylist.scrollView.config.autoHide = false;
        return mylist;
    },
    listFiles_event(){
        var that = this;
        var myevents = this.listFiles.events;
        myevents.on("click", function(id, e){
            var files = that.fileForm.getItem("simplevault").getValue()
            console.log(files)
            var title
            console.log(id)
            for(let i=0; i<files.length; ++i){
                var file = files[i]
                
            console.log(file)
                if(id == file["id"]){
                    title = file["file"]["name"];
                    break;
                }
            }
            console.log(id)
            console.log(title)
            var mdLink = "![" + title + "]({MEDIALABEL}" + title + ")"
            navigator.clipboard.writeText(mdLink)
            .then(function(id){
                MessageDHX({
                    text: "已复制，粘贴在需要显示的位置即可",
                    expire: 2000,
                });
            })
        })
        myevents.on("doubleClick", function(list){
            console.log("双击查看图片")
        })
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMinesubmit = LayoutMinesubmit.init()

export{
    layoutMinesubmit
}
