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
            type: "space",
            rows: [
                {
                    id: "institution",
                    header: '华东师范大学 >> 信息系统开发团队 >> 在线文档帮助系统小组'
                },
                {
                    type: "line",
                    cols: [
                        {
                            id: 'jj',
                            header: '金健'
                        },
                        {
                            id: 'zby',
                            header: '张白岩'
                        },
                        {
                            id: 'nxk',
                            header: '倪寻珂'
                        },
                        {
                            id: 'gyh',
                            header: '高弋涵'
                        }
                    ]
                }
            ]
        })
        return mylayout;
    }
})

var layoutAboutUs = LayoutAboutUs.init()

export{
    layoutAboutUs
}
