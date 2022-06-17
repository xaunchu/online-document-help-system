/* 我的文集 */
import { DataCollection, Layout as LayoutDHX } from "dhx-suite-package";
import { List as ListDHX } from "dhx-suite-package";
import { Form as FormDHX } from "dhx-suite-package";
import {
    alert as AlertDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
    i18n as i18nDHX
} from "dhx-suite-package";
import { marked } from 'marked';
import { layoutMineManager } from './layoutMineManager';

function template(item) {
    let template = "<div class='list_item'>";
        template += "<div class='item_name'>" + item.name; +"</div>";
        template += "<div class='item_name'>" + "<img src='" + item.html; + "' alt=''/></div>";
        template += "</div>";
    return template;
};

var LayoutMineSubmit = ({
    // 0
    layoutMineSubmit: null,
    // 1.1
    submitForm: null,
    // 1.2
    editorForm: null,
    // 1.3
    // 1.3.1
    fileForm: null,
    // 1.3.2
    listFiles: null,
    datalistFiles: new DataCollection(),
    init(){
        this.layoutMineSubmit = this.layoutMinesubmit_create()
        this.layoutMinesubmit_event()
        this.layoutMinesubmit_reload()
        return this.layoutMineSubmit;
    },
    reload(){
        this.submitForm.getItem("title").setValue("")
        this.submitForm.getItem("articleid").setValue("")
        this.editorForm.getItem("textareaEditor").setValue("")
        this.layoutMineSubmit.getCell("preview").attachHTML("")
        this.datalistFiles.removeAll()
        this.fileForm.getItem("simplevault").clear();
    },
    layoutMinesubmit_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows:[
            {
                cols: [
                    {
                        type: "line",
                        resizable: true,
                        rows: [
                            {
                                id: "editorForm1",
                                header: "在线编辑",
                                resizable: true,
                                rows:[
                                    {
                                        id: "submitForm",
                                        align: "end",
                                        padding: "0",
                                        height: "content",
                                    },
                                    {
                                        id: "editorForm",
                                    }
                                ]
                            },
                            {
                                header: "添加附件",
                                height: "content",
                                resizable: true,
                                collapsable: true,
                                align: "end",
                                height: "194",
                                cols: [
                                    {
                                        id: "fileForm",
                                        // width: "275",
                                        gravity: 1
                                    },
                                    {
                                        id: "submitFiles",
                                        minWidth: "100px",
                                        gravity: 4
                                    }
                                ]
                            },
                        ],
                    },
                    {
                        resizable: true,
                        header: "预览（仅供参考）",
                        collapsable: true,
                        align: "right",
                        rows:[
                            {
                                id: "preview",
                                padding: "0 20px",
                            },
                        ]

                    },
                ],
            }]
        });
        return mylayout;
    },
    layoutMinesubmit_event() {
    },
    layoutMinesubmit_reload() {
        // editorForm
        this.editorForm = this.editorForm_create()
        this.editorForm_event()
        this.editorForm_reload()
        this.layoutMineSubmit.getCell("editorForm").attach(this.editorForm)
        // fileForm
        this.fileForm = this.fileForm_create()
        this.fileForm_event()
        this.fileForm_reload()
        this.layoutMineSubmit.getCell("fileForm").attach(this.fileForm)
        // listFiles
        this.listFiles = this.listFiles_create()
        this.listFiles_event()
        this.listFiles_reload()
        this.layoutMineSubmit.getCell("submitFiles").attach(this.listFiles)
        // submitForm
        this.submitForm = this.submitForm_create()
        this.submitForm_event()
        this.submitForm_reload()
        this.layoutMineSubmit.getCell("submitForm").attach(this.submitForm)
    },
    editorForm_create(){
        var myform = new FormDHX(null, {
            width: "100%",
            height: "100%",
            padding: "0px",
            rows: [
                {
                    css: "bg_gray",
                    name: "textareaEditor",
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
        var myevents = this.editorForm.getItem("textareaEditor").events;
        myevents.on("input", function(value){
            var title = that.submitForm.getItem("title").getValue()
            var content = that.editorForm.getItem("textareaEditor").getValue()

            // todo: 每次都要替换这个，资源占用较多，怎么优化？即使用后端显示也得替换这个
            // for 所有的列表项
            // do: if(正则匹配):
            //    替换所有
            that.datalistFiles.forEach(function(item, index, array) {
                var reg = new RegExp("({MEDIALABEL}"+ item.name +")", "ig")
                content = content.replace(reg, item.html);
            });

            that.layoutMineSubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div>")
        })
    },
    editorForm_reload(){

    },
    fileForm_create() {
        var zh_cn = {
            simpleVaultText: "上传图片或视频",
            simpleVaultLabel: "上传文件"
        };
        i18nDHX.setLocale("form", zh_cn);
        var myform = new FormDHX(null, {
            width: "100%",
            rows: [
                {
                    name: "simplevault",
                    type: "simpleVault",
                    css: "bg_white",
                    label: "上传文件帮助：",
                    helpMessage: "上传图片或视频，单击右侧列表以复制链接，把它粘贴在文本框需要的位置即可",
                    singleRequest: true,
                    target: "/MineManager/UploadMedia/action"
                },
            ],
        });
        return myform;
    },
    fileForm_event() {
        var that = this;
        var myevents = this.fileForm.getItem("simplevault").events;
        myevents.on("change", function(files, value) {
            // FileReader 读取本地图片，也要保证左(simplevault)右(listFiles)统一。资源占用不算多，这里已是较优解
            var fileids = []; // 保留目前simplevault所有的文件id，第 2 步要用
            // 1.simplevault的文件有新增时，添加到右侧列表
            // 左有右有则跳过，左有右无则在右添加
            for(let i=0; i<files.length; ++i){
                var file = files[i];
                var id = file["id"];
                fileids.push(id);
                if(!that.datalistFiles.exists(id)){
                    var title = file.file["name"];
                    var array = new Array();
                    array["id"] = id;
                    array["name"] = title;
                    // 本地url
                    var reader = new FileReader();
                    reader.readAsDataURL(files[i].file);
                    reader.onload = function(e){
                        array["html"] = this.result; // 每一轮只会新上传的那个，所以只读一次的办法是必要的
                    }
                    that.datalistFiles.add([array])
                }
            }
            // 2.simplevault的文件有删除时，从右侧列表删除
            // 右有左有则跳过，右有左无则在右删除
            that.datalistFiles.forEach(function(item, index, array) {
                if(!fileids.includes(item.id)){
                    that.datalistFiles.remove(item.id)
                }
            });
        });
        // myevents.on("beforeUploadFile", function(files, value) {
        //     console.log("beforeUploadFile", files, value);
        // });
        // myevents.on("uploadComplete", function(files, value) {
        //     console.log("uploadComplete", files, value);
        // });
        myevents.on("uploadFile", function(file, value, res) {
            if(!res.msgid==200){
                AlertDHX({
                    header: res.msg,
                    text: "图片提交失败，请改变策略再试",
                    buttons: ["确认"],
                    buttonsAlignment: "right"
                })
                // layoutMineManager.getCell("layoutMineright").attachHTML("<div class='title'>文章已提交成功，注意之后不要再重复提交，若需要修改请在「我的文章」标签页中修改</div>");
            };
            that.reload()
        });
    },
    fileForm_reload() {

    },
    submitForm_create(){
        var myform = new FormDHX(null, {
            height: 48,
            cols: [{
                id:"title",
                type: "input",
                width: "70%",
                require: true,
                placeholder:"标题",
            },
            {
                type:"spacer",
            },
            {
                id:"articleid",
                type: "input",
                width: "16%",

                placeholder:"id",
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
        myform.getItem("articleid").hide();
        return myform;
    },
    submitForm_event(){
        var that = this;
        var titleevents = this.submitForm.getItem("title").events;
        titleevents.on("input", function(value){
            var title = that.submitForm.getItem("title").getValue()
            var content = that.editorForm.getItem("textareaEditor").getValue()
            that.layoutMineSubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div>")
        })
        var myevents = this.submitForm.getItem("buttonSubmit").events;
        myevents.on("click", function(id){
            var title = that.submitForm.getItem("title").getValue()
            var articleid = that.submitForm.getItem("articleid").getValue()
            var content = that.editorForm.getItem("textareaEditor").getValue()
            if(title.trim() == ''){
                AlertDHX({
                    header: "！！包含空字符串",
                    text: "标题不能为空，请输入标题",
                    buttons: ["关闭"],
                });
            }else if(content.trim() == ''){
                AlertDHX({
                    header: "！！包含空字符串",
                    text: "文章内容不能为空，请输入文章内容",
                    buttons: ["关闭"],
                });
            }
            AjaxDHX.post("/MineManager/ArticleSubmit/action", {
                content: content,
                name: title,
                articleid: articleid,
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
                    case 200: // 正常获取数据
                        that.fileForm.getItem("simplevault").send({
                            createtime: res.data["article"]["createtime"],
                            articleid: res.data["article"]["id"],
                            _token: that.getCSRF(),
                        })
                        AlertDHX({
                            header: res.msg,
                            text: "文章已提交成功，注意之后不要再重复提交，若需要修改请在「我的文章」标签页中修改",
                            buttons: ["好的"],
                            buttonsAlignment: "right"
                        })
                        break;
                    case 201: // 正常获取数据
                        AlertDHX({
                            header: res.msg,
                            text: "文章提交失败，请改变策略再试",
                            buttons: ["好的"],
                            buttonsAlignment: "right"
                        })
                        break;
                }
            }).catch(function (err) {
                console.log(err);
            });
        })
    },
    submitForm_reload(){

    },
    listFiles_create(){
        var mylist = new ListDHX(null, {
            dragMode: true,
            data: this.datalistFiles,
            template: template,
        })
        return mylist;
    },
    listFiles_event(){
        var that = this;
        var myevents = this.listFiles.events;
        myevents.on("click", function(id, e){
            var files = that.fileForm.getItem("simplevault").getValue();
            var name;
            for(let i=0; i<files.length; ++i){
                var file = files[i]
                if(id == file["id"]){
                    name = file["file"]["name"];
                    break;
                }
            }
            var mdLink = "\n\n![" + name + "]({MEDIALABEL}" + name + ")\n\n"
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

    listFiles_reload(){

    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var layoutMineSubmit = LayoutMineSubmit.init();
var submitForm = LayoutMineSubmit.submitForm;
var editorForm = LayoutMineSubmit.editorForm;


export{
    layoutMineSubmit,
    submitForm,
    editorForm,
}
