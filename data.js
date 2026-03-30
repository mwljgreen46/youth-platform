/**
 * 青年谏言平台 — 共享数据层
 * index.html（桌面端）与 mobile.html（手机端）共用同一份 localStorage
 * key 前缀统一为 jy_，保证数据互通
 */

const CITIES = ['广州','深圳','佛山','东莞','珠海','惠州','中山','江门','肇庆','汕头','汕尾','潮州','揭阳','梅州','河源','清远','韶关','云浮','阳江','茂名','湛江','省公司','产互公司'];
const TYPES  = ['制度建议','工作流程优化','福利待遇','培训发展','团队文化','安全生产','数字化转型','其他'];

/* ---------- 工具 ---------- */
function _now() {
  return new Date().toISOString().replace('T',' ').substring(0,16);
}
function _genSubId() {
  const year = new Date().getFullYear();
  return 'JY' + year + String(DB.getSubmissions().length + 1).padStart(3,'0');
}
function _genId(prefix) {
  return prefix + Date.now();
}

/* ---------- 初始化种子数据 ---------- */
function initSeedData() {
  if (!localStorage.getItem('jy_submissions')) {
    localStorage.setItem('jy_submissions', JSON.stringify([
      { id:'JY2026001', city:'广州', type:'制度建议',   title:'优化请假审批流程减少环节',   content:'目前请假需要三级审批，建议压缩为两级。',                     status:'approved', note:'建议合理，已提交HR部门落实。',    reviewer:'张三',   reviewTime:'2026-03-20 14:30', createTime:'2026-03-18 10:00', updateTime:'2026-03-20 14:30' },
      { id:'JY2026002', city:'深圳', type:'培训发展',   title:'增加前沿技术培训课程',       content:'希望增加AI和云计算的培训机会。',                             status:'pending',  note:'',                               reviewer:'',       reviewTime:'',                 createTime:'2026-03-22 09:15', updateTime:'2026-03-22 09:15' },
      { id:'JY2026003', city:'佛山', type:'团队文化',   title:'举办跨部门交流活动',         content:'建议每季度举办一次跨部门青年交流会。',                       status:'rejected', note:'当前资源有限，暂不安排。',          reviewer:'李四',   reviewTime:'2026-03-25 16:00', createTime:'2026-03-23 11:30', updateTime:'2026-03-25 16:00' },
      { id:'JY2026004', city:'省公司', type:'数字化转型', title:'引入协同办公工具',         content:'推广使用统一协同办公平台提升效率。',                         status:'pending',  note:'',                               reviewer:'',       reviewTime:'',                 createTime:'2026-03-27 08:45', updateTime:'2026-03-27 08:45' },
      { id:'JY2026005', city:'东莞', type:'福利待遇',   title:'增加节日慰问品',             content:'希望在传统节日增加员工慰问品。',                             status:'approved', note:'已纳入下半年福利方案。',            reviewer:'王五',   reviewTime:'2026-03-28 10:00', createTime:'2026-03-26 15:20', updateTime:'2026-03-28 10:00' },
    ]));
  }
  if (!localStorage.getItem('jy_reviewers')) {
    localStorage.setItem('jy_reviewers', JSON.stringify([
      { id:'R001',  name:'张三',     cities:['广州','深圳','珠海'],       createTime:'2026-01-01 00:00' },
      { id:'R002',  name:'李四',     cities:['佛山','东莞','中山'],       createTime:'2026-01-01 00:00' },
      { id:'R003',  name:'王五',     cities:['东莞','惠州','汕头'],       createTime:'2026-01-01 00:00' },
      { id:'SUPER', name:'超级管理员', cities:['ALL'],                    createTime:'2026-01-01 00:00' },
    ]));
  }
  if (!localStorage.getItem('jy_publishes')) {
    localStorage.setItem('jy_publishes', JSON.stringify([
      { id:'P001', title:'2026年2月青年谏言月度解决成果', month:'2026-02', solved:12, summary:'本月共收到谏言31条，解决12条，主要集中在工作流程优化和培训发展领域。', posterUrl:'', publisher:'超级管理员', publishTime:'2026-03-01 10:00', published:true  },
      { id:'P002', title:'2026年1月青年谏言月度解决成果', month:'2026-01', solved:8,  summary:'1月收到谏言22条，解决8条，重点推进了数字化办公工具落地。',             posterUrl:'', publisher:'超级管理员', publishTime:'2026-02-03 09:00', published:true  },
    ]));
  }
}

/* ---------- 数据访问对象 ---------- */
const DB = {
  getSubmissions() { return JSON.parse(localStorage.getItem('jy_submissions') || '[]'); },
  saveSubmissions(d) { localStorage.setItem('jy_submissions', JSON.stringify(d)); },
  getReviewers()   { return JSON.parse(localStorage.getItem('jy_reviewers')   || '[]'); },
  saveReviewers(d) { localStorage.setItem('jy_reviewers',   JSON.stringify(d)); },
  getPublishes()   { return JSON.parse(localStorage.getItem('jy_publishes')   || '[]'); },
  savePublishes(d) { localStorage.setItem('jy_publishes',   JSON.stringify(d)); },

  addSubmission({ city, type, title, content }) {
    const list = this.getSubmissions();
    const item = { id:_genSubId(), city, type, title, content, status:'pending', note:'', reviewer:'', reviewTime:'', createTime:_now(), updateTime:_now() };
    list.push(item);
    this.saveSubmissions(list);
    return item;
  },

  reviewSubmission(id, action, note, reviewerName) {
    const list = this.getSubmissions();
    const idx  = list.findIndex(x => x.id === id);
    if (idx < 0) return false;
    list[idx].status     = action;
    list[idx].note       = note || '';
    list[idx].reviewer   = reviewerName || '';
    list[idx].reviewTime = _now();
    list[idx].updateTime = _now();
    this.saveSubmissions(list);
    return true;
  },

  addReviewer(name, cities) {
    const list = this.getReviewers();
    list.push({ id:_genId('R'), name, cities, createTime:_now() });
    this.saveReviewers(list);
  },

  updateReviewerCities(id, cities) {
    const list = this.getReviewers();
    const idx  = list.findIndex(r => r.id === id);
    if (idx >= 0) { list[idx].cities = cities; this.saveReviewers(list); }
  },

  deleteReviewer(id) {
    this.saveReviewers(this.getReviewers().filter(r => r.id !== id));
  },

  addPublish({ title, month, solved, summary, posterUrl, publisher, published }) {
    const list = this.getPublishes();
    list.unshift({ id:_genId('P'), title, month, solved, summary, posterUrl, publisher, publishTime:_now(), published });
    this.savePublishes(list);
  },

  togglePublish(id) {
    const list = this.getPublishes();
    const idx  = list.findIndex(p => p.id === id);
    if (idx >= 0) { list[idx].published = !list[idx].published; this.savePublishes(list); }
    return list[idx]?.published;
  },

  deletePublish(id) {
    this.savePublishes(this.getPublishes().filter(p => p.id !== id));
  },

  getStats() {
    const subs = this.getSubmissions();
    return {
      total:    subs.length,
      pending:  subs.filter(s => s.status === 'pending').length,
      approved: subs.filter(s => s.status === 'approved').length,
      rejected: subs.filter(s => s.status === 'rejected').length,
    };
  },
};
