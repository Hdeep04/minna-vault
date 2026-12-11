import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Modal,
  Animated,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const START_LANG = 'ja';
const STORE_KEY = 'minna-vault-v1';
const LANG_KEY = 'minna-vault-lang';
const DEPOSIT = 10000;
const RESIDENTS = ['A', 'B', 'C'];
const ROLES = ['board', 'A', 'B', 'C', 'vendor'];
const ROLE_EMOJI = { board: '🧑‍💼', A: '🙋', B: '🙋', C: '🙋', vendor: '🧰' };
const PASS_VOTES = 2;
const ZERO_HASH = '0000000000000000';

const I18N = {
  ja: {
    appName: 'Minna Vault',
    pitch: '住民投票で可決したときだけ支払われる修繕積立金',
    langSwitch: '日本語 / EN',
    langA11y: '言語を英語に切り替える',
    actingAs: '今だれとして操作する？',
    role_board: '理事',
    role_A: '住民A',
    role_B: '住民B',
    role_C: '住民C',
    role_vendor: 'ひだまり修繕',
    vendorName: 'ひだまり修繕サービス',
    vaultTitle: '🏦 みんなの金庫',
    balance: '残高',
    reserved: '確保中',
    available: '提案に使える額',
    vaultEmpty: 'まだ積立金がありません',
    vaultNote: '投票中の提案の金額は「確保中」になります',
    payFund: '💰 積立金を支払う（¥10,000）',
    residentHint: '入金した積立金は、住民投票で可決したときだけ使われます。',
    paidMsg: '{who}として ¥10,000 を入金しました',
    proposeTitle: '📝 支出を提案する',
    boardNote: '理事は提案だけ。投票も送金もできません。',
    subject: '件名',
    subjectPh: '例：外壁の補修',
    amount: '金額（円）',
    amountPh: '例：50000',
    payee: '支払先',
    presets: 'よくある修繕',
    preset1: '外壁の補修',
    preset2: 'エレベーター点検',
    preset3: '廊下の照明交換',
    proposeBtn: '提案する',
    errTitle: '件名を入れてください',
    errAmount: '金額を正しく入れてください',
    errFunds: '残高が足りません（提案に使える額 {amt}）',
    proposedMsg: '「{title}」を提案しました。住民の投票を待っています',
    vendorTitle: '🧰 業者の画面',
    vendorReceived: '受け取った支払い',
    vendorCount: '{n}件の工事',
    vendorNote: '支払いは住民投票で可決したときだけ、金庫から自動で届きます。',
    proposalsTitle: '🗳️ 提案と投票',
    noProposals: 'まだ提案はありません。理事に切り替えて提案してみましょう',
    statusVoting: '投票中',
    statusPaid: '支払い済み',
    statusRejected: '否決',
    payeeLine: '支払先：{vendor}',
    yesCount: '賛成 {n}',
    noCount: '反対 {n}',
    yes: '賛成',
    no: '反対',
    needMore: '可決まであと{n}票（賛成2票で自動支払い）',
    passed: '賛成2票で可決 → 自動で支払い済み',
    rejectedNote: '反対2票で否決 → 確保を解除しました',
    voteYes: '👍 賛成',
    voteNo: '👎 反対',
    votedAs: '投票済み：{choice}',
    boardCannotVote: '理事は投票できません',
    vendorCannotVote: '業者は投票できません',
    votedMsg: '{who}が「{title}」に{choice}しました',
    paidDoneMsg: '可決！{vendor}へ {amt} を自動で支払いました',
    rejectedMsg: '否決されました。{amt} の確保を解除しました',
    celebrateTitle: '🎉 支払い完了',
    celebrateBody: '住民投票で可決し、{vendor}へ {amt} を自動で支払いました',
    celebrateClose: 'とじる',
    historyTitle: '📜 履歴（新しい順）',
    noHistory: 'まだ記録はありません',
    checkBtn: '🔍 記録をチェック',
    checkOk: '改ざんなし',
    checkOkBody: '#{from}〜#{to} の{n}件がすべてつながっています',
    checkEmpty: 'チェックする記録がまだありません',
    checkBad: '記録のつながりが壊れています（#{n}）',
    linkedTo: '前の記録 {code} とつながっています',
    firstRecord: '最初の記録です',
    rec_deposit: '💰 {who}が積立金を入金 {amt}',
    rec_propose: '📝 理事が提案「{title}」{amt}',
    rec_vote: '🗳️ {who}が{choice}「{title}」',
    rec_votePass: '（賛成2票で可決）',
    rec_voteReject: '（反対2票で否決）',
    rec_pay: '🎉 {vendor}へ支払い {amt}',
    rec_reject: '🚫 「{title}」は否決（{amt} の確保を解除）',
    resetBtn: '🔄 最初からやり直す',
    resetNote: '金庫・提案・履歴がすべて空に戻ります',
    confirmTitle: '本当に最初に戻しますか？',
    confirmBody: '金庫・提案・履歴がすべて空になります',
    cancel: 'やめる',
    confirmReset: '戻す',
    resetDone: '最初の状態に戻しました',
  },
  en: {
    appName: 'Minna Vault',
    pitch: 'A repair fund that pays only when residents vote yes',
    langSwitch: '日本語 / EN',
    langA11y: 'Switch language to Japanese',
    actingAs: 'Who are you right now?',
    role_board: 'Board',
    role_A: 'Resident A',
    role_B: 'Resident B',
    role_C: 'Resident C',
    role_vendor: 'Hidamari',
    vendorName: 'Hidamari Repair Service',
    vaultTitle: '🏦 Shared vault',
    balance: 'Balance',
    reserved: 'On hold',
    available: 'Free to propose',
    vaultEmpty: 'No money in the fund yet',
    vaultNote: 'Money for proposals under vote is put "on hold"',
    payFund: '💰 Pay into the fund (¥10,000)',
    residentHint: 'Your money is used only when residents vote yes.',
    paidMsg: 'Paid ¥10,000 as {who}',
    proposeTitle: '📝 Propose a payment',
    boardNote: 'The board can only propose. It cannot vote or send money.',
    subject: 'Title',
    subjectPh: 'e.g. Outer wall repair',
    amount: 'Amount (yen)',
    amountPh: 'e.g. 50000',
    payee: 'Pay to',
    presets: 'Common repairs',
    preset1: 'Outer wall repair',
    preset2: 'Elevator check',
    preset3: 'Hallway lights',
    proposeBtn: 'Propose',
    errTitle: 'Please enter a title',
    errAmount: 'Please enter a valid amount',
    errFunds: 'Not enough money (free to propose: {amt})',
    proposedMsg: 'Proposed "{title}". Waiting for residents to vote',
    vendorTitle: '🧰 Vendor view',
    vendorReceived: 'Payments received',
    vendorCount: '{n} jobs',
    vendorNote: 'Money arrives from the vault automatically, only after residents vote yes.',
    proposalsTitle: '🗳️ Proposals and votes',
    noProposals: 'No proposals yet. Switch to the board and make one',
    statusVoting: 'Voting',
    statusPaid: 'Paid',
    statusRejected: 'Rejected',
    payeeLine: 'Pay to: {vendor}',
    yesCount: 'Yes {n}',
    noCount: 'No {n}',
    yes: 'yes',
    no: 'no',
    needMore: '{n} more yes needed (2 yes = automatic payment)',
    passed: 'Passed with 2 yes → paid automatically',
    rejectedNote: 'Rejected with 2 no → hold released',
    voteYes: '👍 Yes',
    voteNo: '👎 No',
    votedAs: 'You voted: {choice}',
    boardCannotVote: 'The board cannot vote',
    vendorCannotVote: 'Vendors cannot vote',
    votedMsg: '{who} voted {choice} on "{title}"',
    paidDoneMsg: 'Passed! {amt} paid to {vendor} automatically',
    rejectedMsg: 'Rejected. {amt} is no longer on hold',
    celebrateTitle: '🎉 Payment done',
    celebrateBody: 'Residents voted yes, so {amt} was paid to {vendor} automatically',
    celebrateClose: 'Close',
    historyTitle: '📜 History (newest first)',
    noHistory: 'No records yet',
    checkBtn: '🔍 Check records',
    checkOk: 'Not changed',
    checkOkBody: 'All {n} records #{from}–#{to} are linked',
    checkEmpty: 'No records to check yet',
    checkBad: 'The chain is broken (#{n})',
    linkedTo: 'Linked to previous record {code}',
    firstRecord: 'This is the first record',
    rec_deposit: '💰 {who} paid into the fund {amt}',
    rec_propose: '📝 Board proposed "{title}" {amt}',
    rec_vote: '🗳️ {who} voted {choice} on "{title}"',
    rec_votePass: ' (2 yes: passed)',
    rec_voteReject: ' (2 no: rejected)',
    rec_pay: '🎉 Paid {amt} to {vendor}',
    rec_reject: '🚫 "{title}" rejected ({amt} released)',
    resetBtn: '🔄 Start over',
    resetNote: 'The vault, proposals and history will be emptied',
    confirmTitle: 'Really start over?',
    confirmBody: 'The vault, proposals and history will all be emptied',
    cancel: 'Cancel',
    confirmReset: 'Start over',
    resetDone: 'Back to the starting state',
  },
};

const C = {
  bg: '#f7f3ea',
  card: '#ffffff',
  green: '#5d8f48',
  greenSoft: '#7fb069',
  greenDark: '#4f7a3a',
  greenLight: '#e8f3df',
  text: '#3d4a3a',
  muted: '#7d6e52',
  faint: '#a89a7c',
  beige: '#c9b48a',
  brown: '#8a6d3b',
  cream: '#f1ece0',
  red: '#b35a45',
  redLight: '#f7e4de',
};

const EMPTY_VAULT = { balance: 0, proposals: [], records: [] };

function yen(n) {
  return '¥' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function fill(str, vars) {
  return Object.keys(vars || {}).reduce((s, k) => s.split('{' + k + '}').join(String(vars[k])), str);
}

function hashStr(s) {
  let h1 = 0x811c9dc5;
  let h2 = 5381;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = (Math.imul(h2, 33) + c) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

function computeHash(r) {
  return hashStr([r.n, r.type, JSON.stringify(r.data), r.ts, r.prev].join('|'));
}

function makeRecord(records, type, data) {
  const last = records[records.length - 1];
  const r = { n: records.length + 1, type, data, ts: Date.now(), prev: last ? last.hash : ZERO_HASH };
  r.hash = computeHash(r);
  return r;
}

function verifyChain(records) {
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const expectedPrev = i === 0 ? ZERO_HASH : records[i - 1].hash;
    if (r.prev !== expectedPrev || computeHash(r) !== r.hash) return { ok: false, bad: r.n };
  }
  return { ok: true };
}

const short = (h) => h.slice(0, 4) + '…';
const pad4 = (n) => String(n).padStart(4, '0');

function timeLabel(ts) {
  const d = new Date(ts);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

function MainApp() {
  const [lang, setLang] = useState(START_LANG);
  const [role, setRole] = useState('A');
  const [vault, setVault] = useState(EMPTY_VAULT);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [formErr, setFormErr] = useState('');
  const [check, setCheck] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(null);
  const anim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  const t = (key) => I18N[lang][key] || key;
  const who = (r) => t('role_' + r);
  const choiceWord = (c) => t(c === 'yes' ? 'yes' : 'no');

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (data && Array.isArray(data.records) && Array.isArray(data.proposals)) setVault(data);
        }
        const l = await AsyncStorage.getItem(LANG_KEY);
        if (l === 'ja' || l === 'en') setLang(l);
      } catch (e) {}
      setLoaded(true);
    })();
    return () => timerRef.current && clearTimeout(timerRef.current);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORE_KEY, JSON.stringify(vault)).catch(() => {});
  }, [vault, loaded]);

  const toggleLang = () => {
    const next = lang === 'ja' ? 'en' : 'ja';
    setLang(next);
    AsyncStorage.setItem(LANG_KEY, next).catch(() => {});
  };

  const reserved = vault.proposals.filter((p) => p.status === 'voting').reduce((s, p) => s + p.amount, 0);
  const available = vault.balance - reserved;
  const paidProposals = vault.proposals.filter((p) => p.status === 'paid');
  const vendorTotal = paidProposals.reduce((s, p) => s + p.amount, 0);

  const switchRole = (r) => {
    setRole(r);
    setMsg(null);
    setFormErr('');
  };

  const deposit = () => {
    if (!RESIDENTS.includes(role)) return;
    const recs = [...vault.records, makeRecord(vault.records, 'deposit', { who: role, amount: DEPOSIT })];
    setVault({ ...vault, balance: vault.balance + DEPOSIT, records: recs });
    setCheck(null);
    setMsg({ key: 'paidMsg', vars: { who: role }, tone: 'ok' });
  };

  const propose = () => {
    if (role !== 'board') return;
    const ttl = title.trim();
    const amt = parseInt(amount, 10);
    if (!ttl) return setFormErr(t('errTitle'));
    if (!amt || amt <= 0) return setFormErr(t('errAmount'));
    if (amt > available) return setFormErr(fill(t('errFunds'), { amt: yen(Math.max(0, available)) }));
    const p = { id: 'p' + Date.now(), title: ttl, amount: amt, votes: {}, status: 'voting', createdAt: Date.now() };
    const recs = [...vault.records, makeRecord(vault.records, 'propose', { title: ttl, amount: amt })];
    setVault({ ...vault, proposals: [...vault.proposals, p], records: recs });
    setCheck(null);
    setFormErr('');
    setTitle('');
    setAmount('');
    setMsg({ key: 'proposedMsg', vars: { title: ttl }, tone: 'ok' });
  };

  const showCelebrate = (amt) => {
    setCelebrate({ amount: amt });
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 5, tension: 80, useNativeDriver: false }).start();
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCelebrate(null), 3500);
  };

  const vote = (pid, choice) => {
    if (!RESIDENTS.includes(role)) return;
    const p = vault.proposals.find((x) => x.id === pid);
    if (!p || p.status !== 'voting' || p.votes[role]) return;
    const votes = { ...p.votes, [role]: choice };
    const yes = Object.values(votes).filter((v) => v === 'yes').length;
    const no = Object.values(votes).filter((v) => v === 'no').length;
    let status = 'voting';
    let balance = vault.balance;
    let recs = [...vault.records, makeRecord(vault.records, 'vote', { who: role, title: p.title, choice, yes, no })];
    if (yes >= PASS_VOTES) {
      status = 'paid';
      balance -= p.amount;
      recs = [...recs, makeRecord(recs, 'pay', { title: p.title, amount: p.amount })];
    } else if (no >= PASS_VOTES) {
      status = 'rejected';
      recs = [...recs, makeRecord(recs, 'reject', { title: p.title, amount: p.amount })];
    }
    setVault({
      balance,
      records: recs,
      proposals: vault.proposals.map((x) => (x.id === pid ? { ...x, votes, status } : x)),
    });
    setCheck(null);
    if (status === 'paid') {
      setMsg({ key: 'paidDoneMsg', vars: { amt: p.amount }, tone: 'ok' });
      showCelebrate(p.amount);
    } else if (status === 'rejected') {
      setMsg({ key: 'rejectedMsg', vars: { amt: p.amount }, tone: 'warn' });
    } else {
      setMsg({ key: 'votedMsg', vars: { who: role, title: p.title, choice }, tone: 'ok' });
    }
  };

  const runCheck = () => {
    if (vault.records.length === 0) return setCheck({ empty: true, at: 0 });
    const res = verifyChain(vault.records);
    setCheck({ ...res, at: vault.records.length });
  };

  const doReset = () => {
    setVault(EMPTY_VAULT);
    setCheck(null);
    setTitle('');
    setAmount('');
    setFormErr('');
    setCelebrate(null);
    setConfirmOpen(false);
    setMsg({ key: 'resetDone', vars: {}, tone: 'ok' });
  };

  const msgText = (m) => {
    if (!m) return '';
    const v = { ...m.vars };
    if (v.who) v.who = who(v.who);
    if (v.choice) v.choice = choiceWord(v.choice);
    if (v.amt !== undefined) v.amt = yen(v.amt);
    v.vendor = t('vendorName');
    return fill(t(m.key), v);
  };

  const recordText = (r) => {
    const d = r.data;
    const vars = { vendor: t('vendorName'), amt: yen(d.amount || 0), title: d.title || '' };
    if (r.type === 'deposit') return fill(t('rec_deposit'), { ...vars, who: who(d.who) });
    if (r.type === 'propose') return fill(t('rec_propose'), vars);
    if (r.type === 'vote') {
      let s = fill(t('rec_vote'), { ...vars, who: who(d.who), choice: choiceWord(d.choice) });
      if (d.yes >= PASS_VOTES) s += t('rec_votePass');
      else if (d.no >= PASS_VOTES) s += t('rec_voteReject');
      return s;
    }
    if (r.type === 'pay') return fill(t('rec_pay'), vars);
    if (r.type === 'reject') return fill(t('rec_reject'), vars);
    return '';
  };

  const recordColor = (type) =>
    type === 'pay' || type === 'deposit' ? C.greenSoft : type === 'reject' ? C.red : C.beige;

  const checkValid = check && check.at === vault.records.length;
  const sortedProposals = [
    ...vault.proposals.filter((p) => p.status === 'voting').reverse(),
    ...vault.proposals.filter((p) => p.status !== 'voting').reverse(),
  ];
  const isResident = RESIDENTS.includes(role);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.appName}>🏡 {t('appName')}</Text>
            <Text style={styles.pitch}>{t('pitch')}</Text>
          </View>
          <Pressable
            testID="lang-switch"
            accessibilityRole="button"
            accessibilityLabel={t('langA11y')}
            onPress={toggleLang}
            style={({ pressed }) => [styles.langBtn, pressed && styles.pressed]}
          >
            <Text style={styles.langText}>
              <Text style={lang === 'ja' ? styles.langOn : styles.langOff}>日本語</Text>
              <Text style={styles.langOff}> / </Text>
              <Text style={lang === 'en' ? styles.langOn : styles.langOff}>EN</Text>
            </Text>
          </Pressable>
        </View>
        <Text style={styles.actingAs}>{t('actingAs')}</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => {
            const on = role === r;
            return (
              <Pressable
                key={r}
                testID={'role-' + r.toLowerCase()}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={who(r)}
                onPress={() => switchRole(r)}
                style={({ pressed }) => [styles.roleChip, on && styles.roleChipOn, pressed && styles.pressed]}
              >
                <Text style={[styles.roleText, on && styles.roleTextOn]}>
                  {ROLE_EMOJI[r]} {who(r)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card} testID="vault-card">
          <Text style={styles.cardTitle}>{t('vaultTitle')}</Text>
          <Text style={styles.smallLabel}>{t('balance')}</Text>
          <Text style={styles.bigNumber} testID="vault-balance">{yen(vault.balance)}</Text>
          {vault.balance === 0 && vault.records.length === 0 ? (
            <Text style={styles.emptyNote}>{t('vaultEmpty')}</Text>
          ) : null}
          <View style={styles.numRow}>
            <View style={[styles.numBox, { backgroundColor: C.cream }]}>
              <Text style={styles.numLabel}>🔒 {t('reserved')}</Text>
              <Text style={[styles.numValue, { color: C.brown }]} testID="vault-reserved">{yen(reserved)}</Text>
            </View>
            <View style={[styles.numBox, { backgroundColor: C.greenLight }]}>
              <Text style={styles.numLabel}>✨ {t('available')}</Text>
              <Text style={[styles.numValue, { color: C.greenDark }]} testID="vault-available">{yen(available)}</Text>
            </View>
          </View>
          <Text style={styles.footNote}>{t('vaultNote')}</Text>
        </View>

        {isResident ? (
          <View style={styles.card}>
            <Pressable
              testID="deposit-button"
              accessibilityRole="button"
              accessibilityLabel={t('payFund')}
              onPress={deposit}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.primaryText}>{t('payFund')}</Text>
            </Pressable>
            <Text style={styles.hint}>{ROLE_EMOJI[role]} {who(role)}・{t('residentHint')}</Text>
          </View>
        ) : null}

        {role === 'board' ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('proposeTitle')}</Text>
            <Text style={styles.warnNote}>{t('boardNote')}</Text>
            <Text style={styles.fieldLabel}>{t('presets')}</Text>
            <View style={styles.presetRow}>
              {[['preset1', 50000], ['preset2', 30000], ['preset3', 20000]].map(([k, a], i) => (
                <Pressable
                  key={k}
                  testID={'preset-' + (i + 1)}
                  accessibilityRole="button"
                  accessibilityLabel={t(k)}
                  onPress={() => {
                    setTitle(t(k));
                    setAmount(String(a));
                    setFormErr('');
                  }}
                  style={({ pressed }) => [styles.presetChip, pressed && styles.pressed]}
                >
                  <Text style={styles.presetText}>{t(k)} {yen(a)}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.fieldLabel}>{t('subject')}</Text>
            <TextInput
              testID="title-input"
              value={title}
              onChangeText={(v) => { setTitle(v); setFormErr(''); }}
              placeholder={t('subjectPh')}
              placeholderTextColor={C.faint}
              accessibilityLabel={t('subject')}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{t('amount')}</Text>
            <TextInput
              testID="amount-input"
              value={amount}
              onChangeText={(v) => { setAmount(v.replace(/[^0-9]/g, '').slice(0, 9)); setFormErr(''); }}
              placeholder={t('amountPh')}
              placeholderTextColor={C.faint}
              keyboardType="number-pad"
              accessibilityLabel={t('amount')}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{t('payee')}</Text>
            <View testID="payee-chip" style={styles.payeeChip}>
              <Text style={styles.payeeText}>🧰 {t('vendorName')} ✓</Text>
            </View>
            {formErr ? <Text style={styles.errText} testID="form-error">⚠️ {formErr}</Text> : null}
            <Pressable
              testID="propose-button"
              accessibilityRole="button"
              accessibilityLabel={t('proposeBtn')}
              onPress={propose}
              style={({ pressed }) => [styles.primaryBtn, { marginTop: 14 }, pressed && styles.pressed]}
            >
              <Text style={styles.primaryText}>📝 {t('proposeBtn')}</Text>
            </Pressable>
          </View>
        ) : null}

        {role === 'vendor' ? (
          <View style={styles.card} testID="vendor-card">
            <Text style={styles.cardTitle}>{t('vendorTitle')}</Text>
            <Text style={styles.smallLabel}>{t('vendorName')}・{t('vendorReceived')}</Text>
            <Text style={styles.bigNumber}>{yen(vendorTotal)}</Text>
            <Text style={styles.emptyNote}>{fill(t('vendorCount'), { n: paidProposals.length })}</Text>
            <Text style={styles.hint}>{t('vendorNote')}</Text>
          </View>
        ) : null}

        {msg ? (
          <View testID="message" style={[styles.msgBox, msg.tone === 'warn' && styles.msgWarn]}>
            <Text style={styles.msgText}>{msgText(msg)}</Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>{t('proposalsTitle')}</Text>
        {sortedProposals.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyText}>{t('noProposals')}</Text></View>
        ) : (
          sortedProposals.map((p) => {
            const yes = Object.values(p.votes).filter((v) => v === 'yes').length;
            const no = Object.values(p.votes).filter((v) => v === 'no').length;
            const rest = RESIDENTS.length - yes - no;
            const myVote = p.votes[role];
            const statusStyle =
              p.status === 'paid' ? styles.badgePaid : p.status === 'rejected' ? styles.badgeRejected : styles.badgeVoting;
            const statusKey = p.status === 'paid' ? 'statusPaid' : p.status === 'rejected' ? 'statusRejected' : 'statusVoting';
            return (
              <View key={p.id} style={styles.card} testID={'proposal-' + p.id}>
                <View style={styles.propHead}>
                  <Text style={styles.propTitle} numberOfLines={2}>{p.title}</Text>
                  <View style={[styles.badge, statusStyle]}>
                    <Text style={styles.badgeText}>{t(statusKey)}</Text>
                  </View>
                </View>
                <Text style={styles.propAmount}>{yen(p.amount)}</Text>
                <Text style={styles.propPayee}>{fill(t('payeeLine'), { vendor: t('vendorName') })}</Text>

                <View style={styles.barTrack}>
                  <View style={{ flex: yes, backgroundColor: C.greenSoft }} />
                  <View style={{ flex: rest }} />
                  <View style={{ flex: no, backgroundColor: C.beige }} />
                  <View style={styles.passLine} />
                </View>
                <View style={styles.barLabels}>
                  <Text style={[styles.barLabel, { color: C.greenDark }]}>👍 {fill(t('yesCount'), { n: yes })}</Text>
                  <View style={styles.voterRow}>
                    {RESIDENTS.map((r) => (
                      <Text key={r} style={[styles.voter, p.votes[r] === 'yes' && styles.voterYes, p.votes[r] === 'no' && styles.voterNo]}>
                        {r}{p.votes[r] === 'yes' ? '✓' : p.votes[r] === 'no' ? '✗' : ''}
                      </Text>
                    ))}
                  </View>
                  <Text style={[styles.barLabel, { color: C.brown }]}>{fill(t('noCount'), { n: no })} 👎</Text>
                </View>
                <Text style={styles.propNote}>
                  {p.status === 'paid'
                    ? t('passed')
                    : p.status === 'rejected'
                    ? t('rejectedNote')
                    : fill(t('needMore'), { n: PASS_VOTES - yes })}
                </Text>

                {p.status === 'voting' ? (
                  isResident ? (
                    myVote ? (
                      <Text style={styles.votedText}>{fill(t('votedAs'), { choice: choiceWord(myVote) })}</Text>
                    ) : (
                      <View style={styles.voteRow}>
                        <Pressable
                          testID={'vote-yes-' + p.id}
                          accessibilityRole="button"
                          accessibilityLabel={t('voteYes')}
                          onPress={() => vote(p.id, 'yes')}
                          style={({ pressed }) => [styles.voteBtn, styles.voteYes, pressed && styles.pressed]}
                        >
                          <Text style={styles.voteYesText}>{t('voteYes')}</Text>
                        </Pressable>
                        <Pressable
                          testID={'vote-no-' + p.id}
                          accessibilityRole="button"
                          accessibilityLabel={t('voteNo')}
                          onPress={() => vote(p.id, 'no')}
                          style={({ pressed }) => [styles.voteBtn, styles.voteNo, pressed && styles.pressed]}
                        >
                          <Text style={styles.voteNoText}>{t('voteNo')}</Text>
                        </Pressable>
                      </View>
                    )
                  ) : (
                    <Text style={styles.votedText}>
                      🚫 {role === 'board' ? t('boardCannotVote') : t('vendorCannotVote')}
                    </Text>
                  )
                ) : null}
              </View>
            );
          })
        )}

        <Text style={styles.sectionTitle}>{t('historyTitle')}</Text>
        <Pressable
          testID="check-button"
          accessibilityRole="button"
          accessibilityLabel={t('checkBtn')}
          onPress={runCheck}
          style={({ pressed }) => [styles.checkBtn, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>{t('checkBtn')}</Text>
        </Pressable>
        {checkValid ? (
          <View
            testID="check-result"
            style={[styles.checkBox, check.ok === false && { backgroundColor: C.redLight, borderColor: C.red }]}
          >
            {check.empty ? (
              <Text style={styles.checkBody}>{t('checkEmpty')}</Text>
            ) : check.ok ? (
              <>
                <Text style={styles.checkEmoji}>✅</Text>
                <Text style={styles.checkTitle}>{t('checkOk')}</Text>
                <Text style={styles.checkBody}>
                  {fill(t('checkOkBody'), { from: pad4(1), to: pad4(vault.records.length), n: vault.records.length })}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.checkEmoji}>⚠️</Text>
                <Text style={styles.checkTitle}>{fill(t('checkBad'), { n: pad4(check.bad) })}</Text>
              </>
            )}
          </View>
        ) : null}

        {vault.records.length === 0 ? (
          <View style={styles.emptyCard}><Text style={styles.emptyText}>{t('noHistory')}</Text></View>
        ) : (
          [...vault.records].reverse().map((r) => (
            <View key={r.n} testID={'record-' + r.n} style={[styles.recCard, { borderLeftColor: recordColor(r.type) }]}>
              <View style={styles.recHead}>
                <Text style={styles.recMeta}>#{pad4(r.n)} · {timeLabel(r.ts)}</Text>
                <Text style={styles.recMeta}>🔗 {short(r.hash)}{checkValid && check.ok ? ' ✅' : ''}</Text>
              </View>
              <Text style={styles.recText}>{recordText(r)}</Text>
              <Text style={styles.recLink}>
                {r.n === 1 ? t('firstRecord') : fill(t('linkedTo'), { code: short(r.prev) })}
              </Text>
            </View>
          ))
        )}

        <Pressable
          testID="reset-button"
          accessibilityRole="button"
          accessibilityLabel={t('resetBtn')}
          onPress={() => setConfirmOpen(true)}
          style={({ pressed }) => [styles.resetBtn, pressed && styles.pressed]}
        >
          <Text style={styles.resetText}>{t('resetBtn')}</Text>
        </Pressable>
        <Text style={styles.resetNote}>{t('resetNote')}</Text>
      </ScrollView>

      {celebrate ? (
        <Pressable
          testID="celebrate-overlay"
          accessibilityRole="button"
          accessibilityLabel={t('celebrateClose')}
          onPress={() => setCelebrate(null)}
          style={styles.overlay}
        >
          <Animated.View
            style={[
              styles.celebrateCard,
              {
                opacity: anim,
                transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
              },
            ]}
          >
            <Text style={styles.celebrateEmoji}>🎉🏠🎉</Text>
            <Text style={styles.celebrateTitle}>{t('celebrateTitle')}</Text>
            <Text style={styles.celebrateAmt}>{yen(celebrate.amount)}</Text>
            <Text style={styles.celebrateBody}>
              {fill(t('celebrateBody'), { vendor: t('vendorName'), amt: yen(celebrate.amount) })}
            </Text>
            <View style={styles.celebrateClose}>
              <Text style={styles.primaryText}>{t('celebrateClose')}</Text>
            </View>
          </Animated.View>
        </Pressable>
      ) : null}

      <Modal visible={confirmOpen} transparent animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={styles.modalBg}>
          <View style={styles.modalCard} testID="confirm-dialog">
            <Text style={{ fontSize: 30 }}>🔄</Text>
            <Text style={styles.modalTitle}>{t('confirmTitle')}</Text>
            <Text style={styles.modalBody}>{t('confirmBody')}</Text>
            <View style={styles.modalRow}>
              <Pressable
                testID="confirm-cancel"
                accessibilityRole="button"
                accessibilityLabel={t('cancel')}
                onPress={() => setConfirmOpen(false)}
                style={({ pressed }) => [styles.modalBtn, { backgroundColor: C.cream }, pressed && styles.pressed]}
              >
                <Text style={styles.modalCancelText}>{t('cancel')}</Text>
              </Pressable>
              <Pressable
                testID="confirm-reset"
                accessibilityRole="button"
                accessibilityLabel={t('confirmReset')}
                onPress={doReset}
                style={({ pressed }) => [styles.modalBtn, { backgroundColor: C.green }, pressed && styles.pressed]}
              >
                <Text style={styles.primaryText}>{t('confirmReset')}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: '#ebe3d2' },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  appName: { fontSize: 20, fontWeight: '800', color: C.greenDark },
  pitch: { fontSize: 11, color: C.muted, marginTop: 2 },
  langBtn: { minHeight: 44, paddingHorizontal: 12, borderRadius: 22, backgroundColor: C.card, justifyContent: 'center', marginLeft: 8, borderWidth: 1, borderColor: '#e2d9c4' },
  langText: { fontSize: 13 },
  langOn: { color: C.greenDark, fontWeight: '800' },
  langOff: { color: C.faint },
  actingAs: { fontSize: 12, color: C.muted, marginTop: 10, marginBottom: 6 },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  roleChip: { minHeight: 44, paddingHorizontal: 11, borderRadius: 14, backgroundColor: C.card, justifyContent: 'center', borderWidth: 1, borderColor: '#e6dfcd' },
  roleChipOn: { backgroundColor: C.green, borderColor: C.green },
  roleText: { fontSize: 13, color: C.text, fontWeight: '600' },
  roleTextOn: { color: '#fff' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  scroll: { padding: 16, paddingBottom: 40 },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, marginBottom: 12, shadowColor: '#6b5a35', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: C.text, marginBottom: 8 },
  smallLabel: { fontSize: 13, color: C.muted, textAlign: 'center' },
  bigNumber: { fontSize: 36, fontWeight: '800', color: C.greenDark, textAlign: 'center', marginTop: 2 },
  emptyNote: { fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 4 },
  numRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  numBox: { flex: 1, borderRadius: 14, padding: 12, alignItems: 'center' },
  numLabel: { fontSize: 12, color: C.muted, textAlign: 'center' },
  numValue: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  footNote: { fontSize: 11, color: C.faint, textAlign: 'center', marginTop: 10 },
  primaryBtn: { backgroundColor: C.green, borderRadius: 18, minHeight: 54, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '800', textAlign: 'center' },
  hint: { fontSize: 12, color: C.muted, marginTop: 10, lineHeight: 18 },
  warnNote: { fontSize: 12, color: C.brown, backgroundColor: C.cream, padding: 10, borderRadius: 10, marginBottom: 6 },
  fieldLabel: { fontSize: 13, color: C.muted, marginTop: 10, marginBottom: 6, fontWeight: '600' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  presetChip: { minHeight: 44, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.greenLight, justifyContent: 'center' },
  presetText: { fontSize: 12, color: C.greenDark, fontWeight: '700' },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#e2d9c4', borderRadius: 12, paddingHorizontal: 12, fontSize: 16, color: C.text, backgroundColor: '#fffdf8' },
  payeeChip: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.greenLight, borderWidth: 2, borderColor: C.greenSoft, justifyContent: 'center' },
  payeeText: { fontSize: 14, color: C.greenDark, fontWeight: '700' },
  errText: { color: C.red, fontSize: 13, fontWeight: '700', marginTop: 10 },
  msgBox: { backgroundColor: C.greenLight, borderRadius: 14, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: C.greenSoft },
  msgWarn: { backgroundColor: C.cream, borderColor: C.beige },
  msgText: { fontSize: 14, color: C.text, fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: C.text, marginTop: 10, marginBottom: 10 },
  emptyCard: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 12 },
  emptyText: { fontSize: 13, color: C.faint, textAlign: 'center' },
  propHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  propTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: C.text },
  badge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeVoting: { backgroundColor: C.cream },
  badgePaid: { backgroundColor: C.greenLight },
  badgeRejected: { backgroundColor: C.redLight },
  badgeText: { fontSize: 12, fontWeight: '700', color: C.text },
  propAmount: { fontSize: 22, fontWeight: '800', color: C.greenDark, marginTop: 4 },
  propPayee: { fontSize: 12, color: C.muted, marginTop: 2 },
  barTrack: { flexDirection: 'row', height: 14, borderRadius: 7, backgroundColor: C.cream, overflow: 'hidden', marginTop: 12 },
  passLine: { position: 'absolute', left: '66.6%', top: 0, bottom: 0, width: 2, backgroundColor: 'rgba(61,74,58,0.35)' },
  barLabels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  barLabel: { fontSize: 13, fontWeight: '700' },
  voterRow: { flexDirection: 'row', gap: 4 },
  voter: { fontSize: 11, color: C.faint, backgroundColor: C.cream, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, overflow: 'hidden' },
  voterYes: { backgroundColor: C.greenLight, color: C.greenDark, fontWeight: '700' },
  voterNo: { backgroundColor: '#efe6d3', color: C.brown, fontWeight: '700' },
  propNote: { fontSize: 12, color: C.muted, marginTop: 8 },
  voteRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  voteBtn: { flex: 1, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  voteYes: { backgroundColor: C.green },
  voteNo: { backgroundColor: C.card, borderWidth: 2, borderColor: C.beige },
  voteYesText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  voteNoText: { color: C.brown, fontWeight: '800', fontSize: 15 },
  votedText: { fontSize: 13, color: C.muted, marginTop: 10, fontWeight: '600' },
  checkBtn: { backgroundColor: C.green, borderRadius: 22, minHeight: 48, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  checkBox: { backgroundColor: C.greenLight, borderWidth: 2, borderColor: C.greenSoft, borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 12 },
  checkEmoji: { fontSize: 26 },
  checkTitle: { fontSize: 15, fontWeight: '800', color: C.text, marginTop: 4, textAlign: 'center' },
  checkBody: { fontSize: 12, color: '#5c6b58', marginTop: 4, textAlign: 'center' },
  recCard: { backgroundColor: C.card, borderRadius: 14, padding: 12, marginBottom: 8, borderLeftWidth: 5 },
  recHead: { flexDirection: 'row', justifyContent: 'space-between' },
  recMeta: { fontSize: 12, color: C.muted },
  recText: { fontSize: 14, color: C.text, marginTop: 4 },
  recLink: { fontSize: 11, color: C.faint, marginTop: 4 },
  resetBtn: { marginTop: 24, borderWidth: 2, borderColor: C.beige, borderRadius: 16, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  resetText: { color: C.brown, fontSize: 15, fontWeight: '800' },
  resetNote: { textAlign: 'center', fontSize: 11, color: C.muted, marginTop: 8 },
  overlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(61,74,58,0.4)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  celebrateCard: { width: '100%', maxWidth: 340, backgroundColor: C.card, borderRadius: 24, padding: 24, alignItems: 'center', borderWidth: 3, borderColor: C.greenSoft },
  celebrateEmoji: { fontSize: 40 },
  celebrateTitle: { fontSize: 22, fontWeight: '800', color: C.greenDark, marginTop: 6 },
  celebrateAmt: { fontSize: 30, fontWeight: '800', color: C.text, marginTop: 4 },
  celebrateBody: { fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  celebrateClose: { marginTop: 16, backgroundColor: C.green, borderRadius: 14, minHeight: 44, paddingHorizontal: 28, justifyContent: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(61,74,58,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', maxWidth: 320, backgroundColor: C.card, borderRadius: 20, padding: 22, alignItems: 'center' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: C.text, marginTop: 6, textAlign: 'center' },
  modalBody: { fontSize: 13, color: C.muted, marginTop: 8, textAlign: 'center', lineHeight: 20 },
  modalRow: { flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' },
  modalBtn: { flex: 1, minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { color: C.text, fontSize: 15, fontWeight: '700' },
});
