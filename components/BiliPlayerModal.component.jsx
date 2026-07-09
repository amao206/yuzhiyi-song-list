import { Modal } from "react-bootstrap";

import styles from "../styles/Home.module.css";

import { eff_set } from "../config/controllers";

export default function BiliPlayerModal
  ({ props: [ Title, Visible, List, Selected, EffThis, ] }) {
  
  // const bvid_url = bvid => '//player.bilibili.com/player.html?bvid=' + bvid;
  
  return (
    <Modal show = { Visible } onHide = { EffThis.hide_bili_player } fullscreen = "xl-down" size = "xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          { Title }
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className = { styles.biliPlayerDiv }>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px', color: '#888' }}>
            <p>播放器暂时不可用</p>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}
