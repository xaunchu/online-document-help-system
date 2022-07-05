/* 我的文集 */
import { copy } from "clipboard";
import { DataCollection,
    Layout as LayoutDHX,
    List as ListDHX,
    Form as FormDHX,
    Window as WindowDHX,
    alert as AlertDHX,
    message as MessageDHX,
    ajax as AjaxDHX,
    i18n as i18nDHX
} from "dhx-suite-package";
import { marked } from 'marked';
import { Helpers } from "../kinghelpers";

function template(item) {
    let template = "<div class='list_item'>";
        template += "<div class='item_name'>" + item.name; +"</div>";
        template += "<div class='item_name'>" + "<img src='" + item.html; + "' alt=''/></div>";
        template += "</div>";
    return template;
};

var LayoutMineSubmit = ({
    // 0
    windowArticleSubmit: null,
    windowArticleModify: null,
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
        this.windowArticleSubmit = this.windowArticleSubmit_create()
        this.windowArticleSubmit_event()
        this.windowArticleSubmit_reload()
        return this.windowArticleSubmit;
    },
    windowArticleSubmit_create(){
        var mywindow = new WindowDHX({
            title: "新建文章",
            width: "960",
            height: "630",
            resizable: true,
            movable: true,
            closable: false,
            footer: true,
            modal: true,
        });
        mywindow.header.data.add({ icon: "dxi dxi-eraser", value: "重新提交", id: "clear" }, 1);
        mywindow.header.data.add({ type: "spacer" }, 2);
        mywindow.header.data.add({ icon: "dxi dxi-arrow-expand", id: "fullscreen" }, 3);
        mywindow.header.data.add({ icon: "dxi dxi-close", id: "close" }, 4);
        mywindow.footer.data.add({ type: "spacer" });
        mywindow.footer.data.add({
            type: "button",
            view: "link",
            color: "primary",
            value: "放弃",
            id: "decline"
        });
        mywindow.footer.data.add({
            type: "button",
            view: "flat",
            color: "primary",
            value: "提交",
            id: "accept",
        });
        mywindow.footer.data.add({ type: "spacer" });
        return mywindow;
    },
    windowArticleSubmit_event(){
        var that = this;
        var isFullScreen = false;
        this.windowArticleSubmit.header.events.on("click", function (id) {
            switch(id){
                case "clear":
                    that.windowArticleSubmit.header.data.update("title", {value: "新建文章" })
                    that.windowArticleSubmit.footer.data.update("accept", {value: "提交" })
                    that.submitForm.getItem("articleid").setValue("")
                    that.submitForm.getItem("title").setValue("")
                    that.editorForm.getItem("textareaEditor").setValue("")
                    that.fileForm.getItem("simplevault").clear();
                    that.datalistFiles.removeAll()
                    that.layoutMineSubmit.getCell("preview").attachHTML("")
                    break;
                case "fullscreen":
                    if (isFullScreen) {
                        that.windowArticleSubmit.header.data.update("fullscreen", {icon: "dxi dxi-arrow-expand"})
                        that.windowArticleSubmit.unsetFullScreen();
                    } else {
                        that.windowArticleSubmit.header.data.update("fullscreen", {icon: "dxi dxi-arrow-collapse"})
                        that.windowArticleSubmit.setFullScreen();
                    }
                    isFullScreen = !isFullScreen;
                    break;
                case "close":
                    that.windowArticleSubmit.hide();
                    break;
            }
        });
        this.windowArticleSubmit.footer.events.on("click", function (id) {
            if (id == "decline") {
                that.windowArticleSubmit.hide();
            } else if (id == "accept"){
                var articleid = that.submitForm.getItem("articleid").setValue()
                if(articleid == undefined){
                    that.articleSubmit()
                }else{
                    that.articleModify()
                }
            }
        });
    },
    windowArticleSubmit_reload(articleid){
        var that = this;
        this.layoutMineSubmit = this.layoutMineSubmit_create()
        this.layoutMineSubmit_event()
        this.layoutMineSubmit_reload()
        this.windowArticleSubmit.attach(this.layoutMineSubmit)
        if(articleid!=undefined){
            that.windowArticleSubmit.header.data.update("title", {value: "修改文章" })
            that.windowArticleSubmit.footer.data.update("accept", {value: "保存" })
            AjaxDHX.get("/MineManager/ArticleModify/original",{articleid: articleid})
            .then(function(res){
                switch (res.type) {
                    case "success":
                        Helpers.messageX(res.msg);
                        that.submitForm.getItem("articleid").setValue(articleid)
                        that.submitForm.getItem("title").setValue(res.data['title'])
                        that.editorForm.getItem("textareaEditor").setValue(res.data['content'])
                        // todo 文件
                        // that.fileForm.getItem("simplevault").clear();
                        // that.datalistFiles.removeAll()
                        that.layoutMineSubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(res.data['title']) + "</div>" +
                        "<div class='lookup'>" + marked.parse(res.data['preview']) + "</div>")
                        break;
                    case "warning":
                        break;
                    case "error":
                        break;
                }
            })
        }else{

        }
    },
    layoutMineSubmit_create() {
        var mylayout = new LayoutDHX(null, {
            type: "line",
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
                    header: "预览",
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
        });
        return mylayout;
    },
    layoutMineSubmit_event() {
    },
    layoutMineSubmit_reload() {
        // submitForm
        this.submitForm = this.submitForm_create()
        this.submitForm_event()
        this.submitForm_reload()
        this.layoutMineSubmit.getCell("submitForm").attach(this.submitForm)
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
    },

    submitForm_create(){
        var myform = new FormDHX(null, {
            height: 48,
            cols: [{
                id:"articleid",
                type: "input",
                width: "20",
                placeholder:"id",
            },
            {
                type:"spacer",
            },
            {
                id:"title",
                type: "input",
                width: "100%",
                require: true,
                placeholder:"标题",
            }]
        })
        myform.getItem("articleid").hide();
        return myform;
    },
    submitForm_event(){
        var that = this;
        this.submitForm.getItem("title").events.on("input", function(value){
            var title = that.submitForm.getItem("title").getValue()
            var content = that.editorForm.getItem("textareaEditor").getValue()
            that.layoutMineSubmit.getCell("preview").attachHTML("<div class='title'>" + marked.parse(title) + "</div>" +
            "<div class='lookup'>" + marked.parse(content) + "</div>")
        })
    },
    submitForm_reload(){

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
            // 上传
            console.log("qqq")
            that.fileForm.getItem("simplevault").send({
                createtime: res.data["article"]["createtime"],
                articleid: res.data["article"]["id"],
                _token: that.getCSRF(),
            })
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
            };
        });
    },
    fileForm_reload() {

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
    articleSubmit(){
        var that = this
        var title = this.submitForm.getItem("title").getValue()
        var articleid = this.submitForm.getItem("articleid").getValue()
        var content = this.editorForm.getItem("textareaEditor").getValue()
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
            switch (res.type) {
                case "success":
                    Helpers.messageX(res.msg);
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
                case "warning":
                    AlertDHX({
                        header: res.msg,
                        text: "文章提交失败，请改变策略再试",
                        buttons: ["好的"],
                        buttonsAlignment: "right"
                    })
                    break;
                case "error":
                    break;
            }
        }).catch(function (err) {
            console.log(err);
        });
    },
    getCSRF() {
        return document.head.querySelector('meta[name="X-CSRF-TOKEN"]').content;
    },
})

var windowArticleSubmit = LayoutMineSubmit.init();


export{
    windowArticleSubmit,
    LayoutMineSubmit
}
