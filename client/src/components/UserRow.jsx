export function UserRow({ user, onLogout }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      {user.picture ? (
        <img
          src={user.picture}
          alt={user.name}
          width={36}
          height={36}
          referrerPolicy="no-referrer"
          style={{ borderRadius: '50%' }}
        />
      ) : null}
      <span>{user.name}</span>
      <button type="button" onClick={onLogout}>
        Log out
      </button>
    </div>
  );
}
