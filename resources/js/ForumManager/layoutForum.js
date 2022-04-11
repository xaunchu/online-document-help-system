import { Layout as LayoutDHX } from "dhx-suite-package";
var LayoutForum = ({
    layoutForum: null,
    init(){
        this.layoutForum = this.layoutForum_create()
        return this.layoutForum;
    },
    reload(){

    },
    layoutForum_create() {
        var mylayout = new LayoutDHX(null, {
            type: "space",
            cols: [
                {
                    header: "分区",
                    id: "forum_zone",
                    width: "200",
                    height: "content",
                },
                {
                    header: "热帖",
                    id: "forum_hot"
                }
            ]
        })
        return mylayout;
      },
})


export{
    LayoutForum
}