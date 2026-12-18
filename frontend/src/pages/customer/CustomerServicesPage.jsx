import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ConciergeBell, Plus } from 'lucide-react';
import { customerService } from '../../services/customerService';
import PageHeader from '../../components/layout/PageHeader';
import Card, { CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Input from '../../components/common/Input';
import Textarea from '../../components/common/Textarea';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function CustomerServicesPage() {
  const [data, setData] = useState({ services: [], requests: [] });
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    customerService
      .listServices()
      .then((res) => setData(res.data || { services: [], requests: [] }))
      .catch((err) => toast.error(err.message || 'Unable to load hotel services'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedService) return;
    setSubmitting(true);
    try {
      await customerService.requestService({
        serviceId: selectedService._id,
        quantity: Number(quantity),
        notes,
      });
      toast.success(`${selectedService.name} requested and added to your folio`);
      setSelectedService(null);
      setQuantity(1);
      setNotes('');
      load();
    } catch (err) {
      toast.error(err.message || 'Request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hotel Services & In-Room Requests"
        subtitle="Order room service, laundry, airport transfers, or extra amenities during your active stay"
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <>
          <Card className="border-[#E5E2DA]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ConciergeBell className="h-5 w-5 text-[#C89B3C]" />
                Available Hotel Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.services.length === 0 ? (
                <EmptyState
                  title="No active stay services available"
                  description="Services configured by your hotel become orderable once you have an active reservation or checked-in stay."
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.services.map((svc) => (
                    <div
                      key={svc._id}
                      className="flex flex-col justify-between rounded-xl border border-[#E5E2DA] bg-[#F8F6F1]/60 p-4"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B3C]">
                          {String(svc.category || 'service').replace(/_/g, ' ')}
                        </p>
                        <h4 className="mt-1 text-base font-bold text-[#0F1E36]">{svc.name}</h4>
                        {svc.description && <p className="mt-1 text-xs text-[#64748B]">{svc.description}</p>}
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#E5E2DA] pt-3">
                        <span className="font-bold text-[#0F1E36]">{Number(svc.price || 0).toFixed(2)}</span>
                        <Button size="sm" variant="primary" onClick={() => setSelectedService(svc)}>
                          <Plus className="h-3.5 w-3.5" />
                          Request
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>My Service Requests ({data.requests.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {data.requests.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#64748B]">No service requests submitted yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {data.requests.map((req) => (
                    <div
                      key={req._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6E1D6] bg-[#FCFBF8] px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0F1E36]">
                          {req.serviceName} (×{req.quantity})
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {req.hotelId?.hotelName} • {new Date(req.createdAt).toLocaleString()}
                        </p>
                        {req.notes && <p className="mt-1 text-xs text-[#475569]">{req.notes}</p>}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display font-semibold text-[#0F1E36] tabular-nums">
                          {req.hotelId?.currency || 'USD'} {Number(req.total || 0).toFixed(2)}
                        </span>
                        <StatusBadge status={req.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <Modal
        isOpen={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={`Request: ${selectedService?.name || ''}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Quantity"
            type="number"
            min={1}
            max={20}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
          <Textarea
            label="Delivery / Service Notes"
            rows={2}
            placeholder="Preferred time or special instructions..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setSelectedService(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
