import { useNavigate } from 'react-router';
import { SERVICES } from '../domain/catalog';
import { formatCents } from '../domain/money';
import { findByName } from '../domain/subscriptions';
import { useStore } from '../state/store';
import { Modal, ServiceTile } from './ui';

export function ServicePicker() {
  const { list, open } = useStore();
  const navigate = useNavigate();
  return (
    <Modal title="Choose a service" onClose={() => open(null)}>
      <p>Start with a known service. Review the sample plan and price before saving.</p>
      <ul className="picker">
        {SERVICES.map((service) => {
          const tracked = findByName(list, service.name);
          return (
            <li key={service.id}>
              <button
                type="button"
                onClick={() => {
                  // A tracked service opens its page instead, which prevents duplicates.
                  if (tracked) {
                    open(null);
                    navigate(`/subscriptions/${tracked.id}`);
                  } else open({ kind: 'form', serviceId: service.id });
                }}
              >
                <ServiceTile name={service.name} />
                <span className="grow">
                  <strong>{service.name}</strong>
                  <br />
                  <span className="muted">{tracked ? 'Already tracked · view subscription' : 'Ready to add'}</span>
                </span>
                <span>{formatCents(service.priceCents)} / {service.cycle === 'yearly' ? 'yr' : 'mo'}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="button secondary wide" onClick={() => open({ kind: 'form' })}>Enter details manually</button>
    </Modal>
  );
}
