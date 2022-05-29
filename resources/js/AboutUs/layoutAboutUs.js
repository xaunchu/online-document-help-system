import { Layout as LayoutDHX } from 'dhx-suite-package';

var LayoutAboutUs = ({
    layoutAboutUs: null,
    init(){
        this.layoutAboutUs = this.layoutAboutUs_create()
        return this.layoutAboutUs;
    },
    reload(){

    },
    layoutAboutUs_create(){
        var mylayout = new LayoutDHX(null, {
            type: "line",
            rows: [
                {
                    id: "institution",
                    header: '华东师范大学 >> 信息系统开发团队 >> 在线文档帮助系统小组',
                    padding: 20,
                    html: '金健、张白岩、倪寻珂、高弋涵'
                },
            ]
        })
        return mylayout;
    }
})

var layoutAboutUs = LayoutAboutUs.init()

export{
    layoutAboutUs
}
