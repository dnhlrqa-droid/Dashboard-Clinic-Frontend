import {  faBookMedical, faCalendar, faCircleChevronLeft, faCircleChevronRight, faSpinner } from "@fortawesome/free-solid-svg-icons"
import Button from "../components/Button"
import Crads from "../components/Crads"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import Modal from "../components/Modal"
import { useState } from "react"
import { useCreateAppoinmentAPIMutation, useGetAppointmentTodayAPIQuery, useLazyGetAppointmentAPIQuery } from "../store/Appointment.Store"


import {format} from "date-fns"
import type { AppointmentForm, AppointmentProps } from "../types/Types"
import { PageSkeletonLoader } from "../components/Loading"
import { COLORS, MESSAGES, ROLES } from "../utils/constants"
import toast from "react-hot-toast"
import { useGetEmployeeAPIQuery } from "../store/authStore"
import { errorCatch } from "../utils/errorHelpers"
import { AppointmentStatusDropdown } from "../components/StatusDropdown"
import { getInitials } from "../utils/generators"
import { DataTable, type Column } from "../components/Table"



const columns: Column<AppointmentProps>[] = [
  {key: "patientCode", header: "ID", render: (apt) => (
    <>
       {apt.patientId.patientCode}
    </>
  )},
  {key: "appointmentDate", header: "Date", render: (apt) => (
    <>
      {format(apt.appointmentDate, "yyyy-MMM-dd")}
    </>
  )},
  {key: "appointmentTime", header: "Time", render: (apt) => (
    <>
      {format(apt.appointmentDate, "hh:mm a")}
    </>
  )},
  {key: "patient", header: "patient", render: (apt) => (
    <div className="py-1.5 pl-2 text-gray-700 font-semibold text-md flex items-center space-x-1 dark:text-gray-50">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
            {getInitials(apt.patientId.name)}
        </div>
        <span>{apt.patientId.name}</span>
    </div>
  )},
  {key: "doctor", header: "doctor", render: (apt) => (
    <>
        Dr. {apt.patientId.doctor}
    </>
  )},
  {key: "plannedProcedure", header: "Type"},
  {key: "durationMinutes", header: "Duration", render: (apt) => (
    <>
    {apt.durationMinutes} min
    </>
  )},
];


export default function Appointments() {
    const [appointment, setAppointment] = useState<AppointmentForm>({
      doctorId: "",
      patientCode: "",
      durationMinutes: "",
      appointmentDate: "",
      plannedProcedure: "",
      notes: ""
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [toggleButtonStatus, setToggleButtonStatus] = useState("");
    const [isAppointmentToday, setIsAppointmentToday] = useState(true);
    const [page, setPage] = useState(1);

    const [targget, { data, isLoading, isError}] = useLazyGetAppointmentAPIQuery();
    const [createAppointment, {isLoading: createIsLoading}] = useCreateAppoinmentAPIMutation();
    const {data: dataEmployee} = useGetEmployeeAPIQuery();
    const {data: dataAppointmentToday, isLoading: AppointmentTodayLoading} = useGetAppointmentTodayAPIQuery();

    const patients = data?.data || [];
    const isLastPage = page * 20 >= patients.length;

    const handleNextPage = () => {
      if(isLastPage){
        setPage((prev) => prev + 1);
      }
    };

    const handleBackPage = () => {
      if(page > 1){
        setPage((prev) => prev - 1);
      }
    };

    const handleOpenModal = () => {
       setIsModalOpen(true);
    };

    const handleCloseModal = () => {
       setIsModalOpen(false);
       setAppointment({
        doctorId: "",
        patientCode: "",
        durationMinutes: "",
        appointmentDate: "",
        plannedProcedure: "",
        notes: ""
    });
    };


    const handleCreateAppointment = async () => {
         if(appointment.patientCode === "" || appointment.doctorId === "" || appointment.durationMinutes === "" || 
          appointment.plannedProcedure === "" || appointment.appointmentDate === ""
         )return toast.error(MESSAGES.ERROR_ENTER_INPUTS);
       
         try {
              const response = await createAppointment(appointment).unwrap();
              if(response.status){
                toast.success(MESSAGES.SUCCESS_CREATE_APPOINTMENT);
                setIsModalOpen(false);
                 setAppointment({
                    doctorId: "",
                    patientCode: "",
                    durationMinutes: "",
                    appointmentDate: "",
                    plannedProcedure: "",
                    notes: ""
               })
              }
         }catch(error) {
          return toast.error(errorCatch(error) || MESSAGES.ERROR_SERVER);
         }
    };


  const handleGetAllAppointments = async (status?: string) => {
    if(isAppointmentToday) {
      setIsAppointmentToday(false);
    }
    setToggleButtonStatus(status || "");
       try {    
            await targget({status: status, page: page}).unwrap();
          }catch(error) {
          return toast.error(errorCatch(error) || MESSAGES.ERROR_SERVER);
       }
  };


  const displayAppointment = isAppointmentToday ? dataAppointmentToday?.data : data?.data ;
  const filteredAppointment  = displayAppointment ?  displayAppointment : [];



    return (
        <>
           <div className=" fixed top-30 right-10 z-50">
               <Button
                 text="Create Appointments"
                 onClick={() => handleOpenModal()}
           
                />
           </div>


            <Modal 
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title="Register new Appointment"
                text="Fill in the details to add a new appointment to the schedule."
                footer={
                         <div className="flex items-center justify-end space-x-4 ">
                                      <button type="button" onClick={handleCloseModal}
                                        className="text-md shadow-sm shadow-gray-600  py-1.5 px-3 cursor-pointer hover:bg-gray-600 rounded-sm 
                                        hover:text-white
                                      ">
                                          Cancel
                                      </button>
                                          <button disabled={createIsLoading} onClick={() => handleCreateAppointment()}
                                            type="button" className={` ${createIsLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer opacity-100"}
                                            text-sm text-white bg-gray-800 py-1.5 px-3  hover:bg-gray-600 rounded-sm shadow-sm shadow-gray-600`}>
                                            {createIsLoading ? 
                                            <span><FontAwesomeIcon icon={faSpinner} spin /> create...</span>
                                            :
                                                "Register Appointment"
                                            }
                                          </button>                       
                         </div>
                        }
                            >
                        <form>
                              <div className="mb-4 flex items-center justifu-center">
                                            <label className="w-full" htmlFor="patientCode">
                                                  Patient Code
                                                <input value={appointment?.patientCode} 
                                                  onChange={(e) => setAppointment({ ...appointment, patientCode: e.target.value })}
                  
                                                    className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full outline-gray-300 outline-1 focus:outline-gray-500"
                                                  type="text" id="patientCode" placeholder="Patient Code" required/>
                                            </label>
                              </div>
                              <div className="mb-3 flex items-center space-x-4">
                                           <label className="flex flex-col w-full" htmlFor="doctor">
                                              doctor
                                                  <select value={appointment?.doctorId} 
                                                  onChange={(e) => setAppointment({ ...appointment, doctorId: e.target.value })}
                                                    className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full "
                                                        name="doctor" id="doctor">
                                                        <option className="dark:text-gray-800" value="">doctor?</option>
                                                        {dataEmployee?.data.filter((e) => e.role === ROLES.DOCTOR).map((e) => (
                                                          <option className="dark:text-gray-800" key={e._id} value={e._id}>{e.name}</option>
                                                        ))}
                                                  </select>
                                            </label>
                                            <label className="flex flex-col w-full" htmlFor="Date">
                                              Date
                                                  <input value={appointment?.appointmentDate} 
                                                  onChange={(e) => setAppointment({ ...appointment, appointmentDate: e.target.value })}
                                                    className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full outline-gray-300 outline-1 focus:outline-gray-500"
                                                  type="datetime-local" id="Date" placeholder="Date" required/>
                                              </label>
                              </div>
                              <div className="mb-4 flex items-center justifu-center space-x-4">
                                            <label className="flex flex-col w-full" htmlFor="Type">
                                                Type
                                                  <select value={appointment?.plannedProcedure} 
                                                  onChange={(e) => setAppointment({ ...appointment, plannedProcedure: e.target.value })}
                                                    className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full "
                                                    name="Type" id="Type">
                                                    <option className="dark:text-gray-800" value="">Type?</option>
                                                    <option className="dark:text-gray-800" value="Consultation">Consultation</option>
                                                    <option className="dark:text-gray-800" value="Cleaning">Cleaning</option>
                                                    <option className="dark:text-gray-800" value="Filling">Filling</option>
                                                    <option className="dark:text-gray-800" value="Root-Canal-Session">Root-Canal-Session</option>
                                                    <option className="dark:text-gray-800" value="Extraction">Extraction</option>
                                                  </select>
                                            </label>
                                              <label className="flex flex-col w-full" htmlFor="Time">
                                                  Time
                                                  <div className="flex items-center rounded-sm shadow-sm shadow-gray-600 
                                                      
                                                  ">
                                                    <select value={appointment?.durationMinutes} 
                                                       onChange={(e) => setAppointment({ ...appointment, durationMinutes: e.target.value })}
                                                        className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full "
                                                        name="Time" id="Time">
                                                        <option className="dark:text-gray-800" value="">Time?</option>
                                                        <option className="dark:text-gray-800" value="30">30</option>
                                                        <option className="dark:text-gray-800" value="20">20</option>
                                                        <option className="dark:text-gray-800" value="15">15</option>
                                                  </select>
                                                  </div>
                                            </label>
                              </div>
                              <div className="mb-4">
                                            <label className="flex flex-col w-full" htmlFor="notes">
                                              Notes
                                                  <input value={appointment?.notes} 
                                                  onChange={(e) => setAppointment({ ...appointment, notes: e.target.value })}
                                                    className="p-2 rounded-sm shadow-sm shadow-gray-600 w-full outline-gray-300 outline-1 focus:outline-gray-500"
                                                  type="text" id="notes" placeholder="notes" required/>
                                              </label>
                              </div>
                        </form>
           </Modal>

      <div className="h-screen py-15 px-10 animate-[fadeInUp_0.4s_ease-out_forwards] bg-gray-50 text-gray-800 
       dark:bg-gray-800 dark:text-gray-50 overflow-y-auto
      ">
          <div className="flex items-center space-x-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-800/20 text-blue-700 shadow-sm dark:bg-gray-100">
                  <FontAwesomeIcon className="text-xl" icon={faCalendar} />
              </div>
              <div>
                 <h1 className="text-3xl">Appointments</h1>
                  <p className="text-md mt-3">Manage upcoming and past visits across your clinic.</p>
              </div>
          </div>

          <div className="my-8 flex items-center">
              <Crads 
                title="Total"
                icon={faBookMedical}
                count={filteredAppointment.length || 0}
                lable="Total Appointments"
                color={COLORS.DARK}
              />
          </div>

                 {isError ? 
                           <div className="h-screen">
                              <div  className="px-4 py-10 text-center">
                                  <h1 className="text-2xl">Network Error</h1>
                                  <p className="text-lg">Make sure you are connected for the network.</p>
                                  <button onClick={() => handleGetAllAppointments()}
                                   className="text-xl rounded-md cursor-pointer bg-blue-600 text-white hover:bg-blue-500
                                    transition-all duration-300 active:scale-90 mt-5 w-25 py-1
                                  "
                                  >
                                     Reload
                                  </button>
                               </div>
                            </div>
                           :
                      <>
                        { isLoading || AppointmentTodayLoading ?
                                   <div >
                                       <PageSkeletonLoader />
                                   </div>
                               :

                               <>
                               <div className="flex items-center justify-center">
                                    <div className="flex items-center justify-between w-[95%] mb-4 ">
                                        <div className=" flex items-center justify-between space-x-4 w-[30%]">
                                                <div className=" flex items-center space-x-10">
                                                    <button disabled={page === 1} onClick={() => handleBackPage()}
                                                      title="back" 
                                                      className={`text-gray-800 text-3xl  hover:text-gray-600 active:scale-90 transition-all
                                                        duration-100 ${page > 1 ? " opacity-100 cursor-pointer" : " opacity-50 cursor-not-allowed"}
                                                         dark:text-gray-50 dark:hover:text-gray-600
                                                        `}>
                                                      <FontAwesomeIcon icon={faCircleChevronLeft} />
                                                    </button>
                                                    <button disabled={isLastPage} onClick={() => handleNextPage()}
                                                      title="next" className={`text-gray-800 text-3xl hover:text-gray-600 active:scale-90 transition-all
                                                      duration-100 ${!isLastPage ? "opacity-100 cursor-pointer" : "opacity-50 cursor-not-allowed"}
                                                       dark:text-gray-50 dark:hover:text-gray-600
                                                      `}>
                                                      <FontAwesomeIcon icon={faCircleChevronRight} />
                                                    </button>
                                                </div>
                                          </div>
                                    </div>
                                </div>
                      <div className="flex items-center justify-center overflow-hidden">
                          <div className="w-[95%] overflow-hidden rounded-xl border border-gray-200 bg-white shadow shadow-gray-700
                             max-h-150  overflow-y-scroll dark:bg-gray-800 dark:border-gray-50">
                             <div className="py-3 flex items-center justify-between px-5">
                            <div className="flex items-center space-x-4">
                                 <button title="Appointments for today" onClick={() => {setIsAppointmentToday(true)}}
                                  className={`text-md py-1 px-4 rounded-md cursor-pointer hover:bg-emerald-500/80
                                    transition-all duration-100 active:scale-90 font-semibold bg-emerald-700 text-blue-50`}>
                                  Today
                                </button>
                                
                                    <button title="All Appointments" onClick={() => {handleGetAllAppointments("")}}
                                      className={`text-md py-1 px-4 rounded-md cursor-pointer hover:bg-blue-700/50
                                      transition-all duration-100 active:scale-90 font-semibold bg-blue-800/20 text-blue-700
                                      dark:text-white dark:shadow dark:shadow-gray-600`}>
                                    All
                                    </button>
                            </div>
                            <div className=" flex items-center justify-around rounded-md shadow-sm shadow-gray-500 py-.5 px-2 w-[50%]
                            dark:bg-gray-800 dark:shadow-gray-50">
                                 <button onClick={() => {handleGetAllAppointments("")}}
                                  className={`text-md text-blue-700 ${toggleButtonStatus === "" ? "bg-blue-800/30" : ""} rounded-md
                                   py-1 px-5 my-1 cursor-pointer font-semibold hover:bg-blue-800/30 dark:text-white dark:shadow dark:shadow-gray-600
                                   `}>
                                    All
                                 </button>
                                 <button onClick={() => {handleGetAllAppointments("Pending")}}
                                  className={`text-md text-blue-700 ${toggleButtonStatus === "Pending" ? "bg-blue-800/30" : ""} rounded-md
                                   py-1 px-5 my-1 cursor-pointer font-semibold hover:bg-blue-800/30 dark:text-white dark:shadow dark:shadow-gray-600`}>
                                    Pending
                                 </button>
                                 <button onClick={() => {handleGetAllAppointments("Completed")}}
                                  className={`text-md text-blue-700 ${toggleButtonStatus === "Completed" ? "bg-blue-800/30" : ""} rounded-md
                                   py-1 px-5 my-1 cursor-pointer font-semibold hover:bg-blue-800/30 dark:text-white dark:shadow dark:shadow-gray-600`}>
                                    Completed
                                </button>
                                 <button onClick={() => {handleGetAllAppointments("Cancelled")}}
                                  className={`text-md text-blue-700 ${toggleButtonStatus === "Cancelled" ? "bg-blue-800/30" : ""}
                                   rounded-md py-1 px-5 my-1 cursor-pointer font-semibold hover:bg-blue-800/30 dark:text-white dark:shadow dark:shadow-gray-600`}>
                                    Cancelled
                                 </button>
                                 <button onClick={() => {handleGetAllAppointments("no-show")}}
                                  className={`text-md text-blue-700 ${toggleButtonStatus === "no-show" ? "bg-blue-800/30" : ""}
                                   rounded-md py-1 px-5 my-1 cursor-pointer font-semibold min-w-30 hover:bg-blue-800/30 dark:text-white dark:shadow dark:shadow-gray-600`}>
                                    No Show
                                 </button>
                            </div>
                             </div>
                            <DataTable<AppointmentProps>
                              emptyMessage="there are no appointments to display."
                              data={filteredAppointment}
                              columns={columns}
                              keyExtractor={(apt) => apt._id}
                              renderActions={(apt) => (
                                <AppointmentStatusDropdown appointmentId={apt._id} currentStatus={apt.status} />
                              )}
                            />
                          </div>
                      </div>
                      </>
                      }
                  </>
                }
               </div>
         </>
    )
}