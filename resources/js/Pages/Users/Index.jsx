import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import Modal from '@/Components/Modal';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import { useState } from 'react';

export default function Index({ auth, users }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'member',
    });

    const updateRole = (userId, role) => {
        router.patch(route('users.update', userId), { role });
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('users.store'), {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                reset();
            },
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header="Admin Permission"
        >
            <Head title="Admin Permission" />

            <div className="space-y-8">
                <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 min-h-[600px]">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">User Role Management</h3>
                            <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-bold">Manage system access levels</p>
                        </div>
                        <PrimaryButton onClick={() => setIsCreateModalOpen(true)} className="!rounded-xl !bg-[#7a8d75] hover:!bg-[#6a7d65]">
                            + Add User
                        </PrimaryButton>
                    </div>
                    
                    <div className="overflow-x-auto rounded-2xl border border-gray-50">
                        <table className="min-w-full divide-y divide-gray-50">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Name</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Current Role</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Change Role</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50/30 transition-colors">
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <span className="text-sm font-bold text-gray-800">{user.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 font-medium">{user.email}</td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <span className={`capitalize px-3 py-1 rounded-full text-[10px] font-bold tracking-widest shadow-sm ${
                                                user.role === 'admin' ? 'bg-indigo-50 text-indigo-600' :
                                                user.role === 'manager' ? 'bg-blue-50 text-blue-600' :
                                                'bg-gray-50 text-gray-600'
                                            }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <select 
                                                className="bg-white border border-gray-100 text-gray-700 text-xs rounded-xl focus:ring-[#7a8d75] focus:border-[#7a8d75] block w-full max-w-[120px] p-2 font-bold shadow-sm"
                                                value={user.role}
                                                onChange={(e) => updateRole(user.id, e.target.value)}
                                                disabled={user.id === auth.user.id}
                                            >
                                                <option value="member">Member</option>
                                                <option value="manager">Manager</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Modal show={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} maxWidth="xl">
                <form onSubmit={submit} className="p-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Add New User</h2>
                    <p className="text-sm text-gray-400 mb-8">Create a new account with specific role access.</p>

                    <div className="space-y-6">
                        <div>
                            <InputLabel value="Full Name" />
                            <TextInput value={data.name} onChange={(e) => setData('name', e.target.value)} className="w-full !rounded-xl" required />
                            <InputError message={errors.name} />
                        </div>

                        <div>
                            <InputLabel value="Email Address" />
                            <TextInput type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} className="w-full !rounded-xl" required />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel value="Password" />
                                <TextInput type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} className="w-full !rounded-xl" required />
                                <InputError message={errors.password} />
                            </div>
                            <div>
                                <InputLabel value="Confirm" />
                                <TextInput type="password" value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} className="w-full !rounded-xl" required />
                            </div>
                        </div>

                        <div>
                            <InputLabel value="Assign Role" />
                            <select
                                value={data.role}
                                onChange={(e) => setData('role', e.target.value)}
                                className="w-full rounded-xl border-gray-100 focus:border-[#7a8d75] focus:ring-[#7a8d75] font-bold text-sm text-gray-700"
                            >
                                <option value="member">Member</option>
                                <option value="manager">Manager</option>
                                <option value="admin">Admin</option>
                            </select>
                            <InputError message={errors.role} />
                        </div>
                    </div>

                    <div className="mt-10 flex justify-end space-x-3">
                        <SecondaryButton onClick={() => setIsCreateModalOpen(false)} className="!rounded-xl">Cancel</SecondaryButton>
                        <PrimaryButton className="!rounded-xl !bg-[#7a8d75] hover:!bg-[#6a7d65]" disabled={processing}>Create User</PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
