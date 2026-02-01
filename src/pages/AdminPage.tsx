import { useState, useEffect } from 'react';
import { Shield, Flag, CheckCircle, XCircle, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Report } from '@/types';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { addToast } from '@/components/ui/Toast';

interface ReportWithDetails extends Report {
  provider_name?: string;
  reporter_name?: string;
}

export function AdminPage() {
  const [reports, setReports] = useState<ReportWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      
      // Fetch all reports
      const { data: reportsData, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Enrich with names
      const enrichedReports = await Promise.all(
        (reportsData || []).map(async (report) => {
          // Get provider name
          const { data: providerData } = await supabase
            .from('service_providers')
            .select('business_name')
            .eq('user_id', report.provider_id)
            .single();

          // Get reporter name
          const { data: reporterData } = await supabase
            .from('users')
            .select('name')
            .eq('id', report.reporter_id)
            .single();

          return {
            ...report,
            provider_name: providerData?.business_name || 'Unknown Provider',
            reporter_name: reporterData?.name || 'Anonymous',
          };
        })
      );

      setReports(enrichedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      addToast('error', 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (reportId: string, status: 'reviewed' | 'resolved') => {
    try {
      const { error } = await supabase
        .from('reports')
        .update({ status })
        .eq('id', reportId);

      if (error) throw error;

      setReports(reports.map(r => 
        r.id === reportId ? { ...r, status } : r
      ));
      addToast('success', `Report marked as ${status}`);
    } catch (error) {
      console.error('Error updating report:', error);
      addToast('error', 'Failed to update report');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'reviewed':
        return <Badge variant="info"><CheckCircle className="h-3 w-3 mr-1" />Reviewed</Badge>;
      case 'resolved':
        return <Badge variant="success"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-slate-200 rounded w-1/3" />
        <div className="h-48 bg-slate-200 rounded-2xl" />
        <div className="h-48 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  const pendingReports = reports.filter(r => r.status === 'pending');
  const otherReports = reports.filter(r => r.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-amber-100 rounded-xl">
          <Shield className="h-6 w-6 text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-500">Manage reports and provider status</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-amber-600">{pendingReports.length}</p>
            <p className="text-sm text-slate-500">Pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {reports.filter(r => r.status === 'reviewed').length}
            </p>
            <p className="text-sm text-slate-500">Reviewed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {reports.filter(r => r.status === 'resolved').length}
            </p>
            <p className="text-sm text-slate-500">Resolved</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Reports */}
      {pendingReports.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Flag className="h-5 w-5 text-amber-500" />
              <h2 className="text-lg font-semibold text-slate-900">Pending Reports</h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {pendingReports.map((report) => (
              <div key={report.id} className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-slate-900">{report.provider_name}</p>
                    <p className="text-sm text-slate-500">Reported by {report.reporter_name}</p>
                  </div>
                  {getStatusBadge(report.status)}
                </div>
                <p className="text-slate-700 mb-3">{report.reason}</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => report.id && updateReportStatus(report.id, 'reviewed')}
                  >
                    Mark Reviewed
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => report.id && updateReportStatus(report.id, 'resolved')}
                  >
                    Resolve
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* All Reports */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">All Reports</h2>
        </CardHeader>
        <CardContent>
          {reports.length > 0 ? (
            <div className="space-y-3">
              {otherReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900">{report.provider_name}</p>
                      {getStatusBadge(report.status)}
                    </div>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-1">{report.reason}</p>
                  </div>
                  {report.status !== 'resolved' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => report.id && updateReportStatus(report.id, 'resolved')}
                    >
                      <XCircle className="h-4 w-4 mr-1" />
                      Resolve
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">
              No reports to review. Great job! 🎉
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
