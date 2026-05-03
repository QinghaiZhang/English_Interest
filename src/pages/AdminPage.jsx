import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function AdminPage() {
  const {
    state,
    activeMember,
    canUseAdmin,
    editingMember,
    editingMemberId,
    editDraft,
    setEditDraft,
    setEditingMemberId,
    newMember,
    setNewMember,
    adminMessage,
    settlementMonths,
    selectedSettlementMonth,
    setSelectedSettlementMonth,
    settlementMessage,
    currentMonthKey,
    handleAddMember,
    handleSaveEdit,
    handleDeleteMember,
    handleSettlement,
    handleStartEdit,
  } = useFamilyContext();
  const { t, getRoleLabel } = useLanguage();

  return (
    <section className="panel panel-admin">
      <div className="section-heading">
        <p className="eyebrow">Parent Admin</p>
        <h2>{t("adminTitle")}</h2>
      </div>

      {canUseAdmin ? (
        <div className="admin-grid">
          <article className="admin-card">
            <p className="eyebrow">User Management</p>
            <h3>{t("adminManageUsers")}</h3>
            <p className="panel-copy">{t("adminManageDesc")}</p>

            <div className="admin-user-list">
              {state.members.map((member) => (
                <article className="admin-user-item" key={member.id}>
                  <div>
                    <strong>{member.name}</strong>
                    <p>{t("adminMemberInfo", { role: getRoleLabel(member.role), pin: member.pin, wish: member.rewardWish || t("familySurpriseReward") })}</p>
                    <p>{t("adminUsernameLabel", { username: member.authUsername || t("adminNotBound") })}</p>
                  </div>
                  <div className="admin-actions">
                    <button className="ghost-button small-button" type="button" onClick={() => handleStartEdit(member)}>{t("adminEdit")}</button>
                    <button className="ghost-button small-button danger-button" type="button" onClick={() => handleDeleteMember(member.id)}>{t("adminDelete")}</button>
                  </div>
                </article>
              ))}
            </div>

            <p className={`form-message ${adminMessage.tone}`.trim()}>{adminMessage.text}</p>
          </article>

          <article className="admin-card">
            <p className="eyebrow">Add / Edit</p>
            <h3>{editingMember ? t("adminEditingName", { name: editingMember.name }) : t("adminAddNewMember")}</h3>

            <form className="stack-form slim-form" onSubmit={editingMember ? handleSaveEdit : handleAddMember}>
              <label>
                <span>{t("adminMemberName")}</span>
                <input
                  type="text"
                  placeholder={t("adminNamePlaceholder")}
                  value={editingMember ? editDraft.name : newMember.name}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, name: event.target.value })) : setNewMember((current) => ({ ...current, name: event.target.value }))}
                />
              </label>
              <label>
                <span>{t("adminRole")}</span>
                <select
                  value={editingMember ? editDraft.role : newMember.role}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, role: event.target.value })) : setNewMember((current) => ({ ...current, role: event.target.value }))}
                >
                  {[
                    { value: "爸爸", label: t("roleFather") },
                    { value: "妈妈", label: t("roleMother") },
                    { value: "宝宝", label: t("roleBaby") },
                    { value: "哥哥", label: t("roleBrother") },
                    { value: "姐姐", label: t("roleSister") },
                    { value: "爷爷", label: t("roleGrandpa") },
                    { value: "奶奶", label: t("roleGrandma") },
                  ].map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
                </select>
              </label>
              <label>
                <span>{t("adminLoginPassword")}</span>
                <input
                  type="password"
                  placeholder={t("adminPinPlaceholder")}
                  value={editingMember ? editDraft.pin : newMember.pin}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, pin: event.target.value })) : setNewMember((current) => ({ ...current, pin: event.target.value }))}
                />
              </label>
              <label>
                <span>{t("adminRewardWish")}</span>
                <input
                  type="text"
                  placeholder={t("adminWishPlaceholder")}
                  value={editingMember ? editDraft.rewardWish : newMember.rewardWish}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, rewardWish: event.target.value })) : setNewMember((current) => ({ ...current, rewardWish: event.target.value }))}
                />
              </label>
              <label>
                <span>{t("adminBindUsername")}</span>
                <input
                  type="text"
                  placeholder={t("adminUsernamePlaceholder")}
                  value={editingMember ? editDraft.authUsername : newMember.authUsername}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, authUsername: event.target.value })) : setNewMember((current) => ({ ...current, authUsername: event.target.value }))}
                />
              </label>
              <label>
                <span>{t("adminHomeBackground")}</span>
                <input
                  type="text"
                  placeholder={t("adminBackgroundPlaceholder")}
                  value={editingMember ? editDraft.homeBackground : newMember.homeBackground}
                  onChange={(event) => editingMember ? setEditDraft((current) => ({ ...current, homeBackground: event.target.value })) : setNewMember((current) => ({ ...current, homeBackground: event.target.value }))}
                />
              </label>

              <button className="button primary block" type="submit">{editingMember ? t("adminSaveMember") : t("adminAddMemberBtn")}</button>
              {editingMember ? (
                <button className="button secondary block" type="button" onClick={() => setEditingMemberId(null)}>{t("adminCancelEdit")}</button>
              ) : null}
            </form>

            <div className="admin-summary-grid">
              <article>
                <span>{t("adminFamilyCount")}</span>
                <strong>{state.members.length}</strong>
              </article>
              <article>
                <span>{t("adminMonthlyLogs")}</span>
                <strong>{state.logs.filter((log) => log.monthKey === currentMonthKey).length}</strong>
              </article>
            </div>
          </article>

          <article className="admin-card">
            <p className="eyebrow">Monthly Settlement</p>
            <h3>{t("adminSettlementTitle")}</h3>
            <p className="panel-copy">{t("adminSettlementDesc")}</p>

            <form className="stack-form slim-form" onSubmit={handleSettlement}>
              <label>
                <span>{t("adminSelectMonth")}</span>
                <select value={selectedSettlementMonth} onChange={(event) => setSelectedSettlementMonth(event.target.value)}>
                  {settlementMonths.length ? settlementMonths.map((month) => <option key={month} value={month}>{month}</option>) : <option value="">{t("adminNoSettlementMonth")}</option>}
                </select>
              </label>
              <button className="button secondary block" type="submit">{t("adminGenerateSettlement")}</button>
            </form>
            <p className={`form-message ${settlementMessage.tone}`.trim()}>{settlementMessage.text}</p>
          </article>
        </div>
      ) : (
        <div className="admin-locked">
          <h3>{t("adminNoPermission")}</h3>
          <p>{t("adminNoPermissionDesc")}</p>
        </div>
      )}
    </section>
  );
}
